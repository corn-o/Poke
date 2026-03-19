import fs from 'node:fs/promises';
import path from 'node:path';
import * as cheerio from 'cheerio';
import { Dataset, SetRecord } from '../lib/schema';

const manualPath = path.join(process.cwd(), 'data', 'manual-sources.json');
const outDir = path.join(process.cwd(), 'data', 'generated');
const outPath = path.join(outDir, 'sets.json');

type ManualSet = {
  slug: string;
  name: string;
  releaseDate: string;
  series?: string;
  description?: string;
  pokebeachUrl: string;
  pokemonUrl: string;
  pressUrl?: string;
  image?: string;
};

type PokemonTcgSet = {
  id: string;
  name: string;
  series: string;
  printedTotal?: number;
  total?: number;
  releaseDate?: string;
  images?: { symbol?: string; logo?: string };
  legalities?: Record<string, string>;
};

type PokemonTcgCard = {
  id: string;
  name: string;
  number?: string;
  rarity?: string;
  supertype?: string;
  subtypes?: string[];
  hp?: string;
  types?: string[];
  artist?: string;
  images?: { small?: string; large?: string };
  tcgplayer?: { url?: string };
  cardmarket?: { url?: string };
};

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: {
      'user-agent': 'Mozilla/5.0 (compatible; PokeUpcomingSetsBot/1.0; +https://example.com)'
    },
    next: { revalidate: 0 }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }

  return response.text();
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'user-agent': 'Mozilla/5.0 (compatible; PokeUpcomingSetsBot/1.0; +https://example.com)'
    },
    next: { revalidate: 0 }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function extractProductsFromArticle(html: string): { name: string; category?: string; releaseDate?: string }[] {
  const $ = cheerio.load(html);
  const products = new Map<string, { name: string; category?: string; releaseDate?: string }>();

  $('li, p, h2, h3').each((_, element) => {
    const text = normalizeWhitespace($(element).text());
    if (!text) {
      return;
    }

    const match = text.match(/(Elite Trainer Box|Booster Bundle|Booster Box|Checklane Blister|Build & Battle Box|Mini Tin|Poster Collection|Collection|Premium Collection|Binder Collection|Accessory Pouch|Tech Sticker Collection|Booster Pack|Three-Booster Blister)/i);
    if (!match) {
      return;
    }

    const name = text.split(/[:\-–—]/)[0].trim();
    if (!products.has(name)) {
      products.set(name, {
        name,
        category: match[1]
      });
    }
  });

  return [...products.values()];
}

function extractDescriptionFromPokemon(html: string): string | undefined {
  const $ = cheerio.load(html);
  const paragraphs = $('main p')
    .map((_, el) => normalizeWhitespace($(el).text()))
    .get()
    .filter(Boolean);

  return paragraphs.slice(0, 2).join(' ');
}

async function fetchPokemonTcgSetByName(name: string): Promise<PokemonTcgSet | null> {
  const encodedName = encodeURIComponent(`name:"${name}"`);
  const url = `https://api.pokemontcg.io/v2/sets?q=${encodedName}`;
  const data = await fetchJson<{ data: PokemonTcgSet[] }>(url);
  return data.data[0] ?? null;
}

async function fetchPokemonTcgCards(setId: string): Promise<PokemonTcgCard[]> {
  const query = encodeURIComponent(`set.id:${setId}`);
  const url = `https://api.pokemontcg.io/v2/cards?q=${query}&pageSize=250&orderBy=number`;
  const data = await fetchJson<{ data: PokemonTcgCard[] }>(url);
  return data.data;
}

async function buildSetRecord(entry: ManualSet): Promise<SetRecord> {
  const [pokebeachHtml, pokemonHtml, tcgSet] = await Promise.allSettled([
    fetchText(entry.pokebeachUrl),
    fetchText(entry.pokemonUrl),
    fetchPokemonTcgSetByName(entry.name)
  ]);

  const pokebeachContent = pokebeachHtml.status === 'fulfilled' ? pokebeachHtml.value : '';
  const pokemonContent = pokemonHtml.status === 'fulfilled' ? pokemonHtml.value : '';
  const matchedSet = tcgSet.status === 'fulfilled' ? tcgSet.value : null;
  const cards = matchedSet?.id ? await fetchPokemonTcgCards(matchedSet.id).catch(() => []) : [];

  return {
    slug: entry.slug,
    name: matchedSet?.name ?? entry.name,
    releaseDate: matchedSet?.releaseDate ?? entry.releaseDate,
    series: matchedSet?.series ?? entry.series,
    description:
      extractDescriptionFromPokemon(pokemonContent) ||
      entry.description ||
      `Upcoming Pokémon TCG set: ${entry.name}`,
    image: matchedSet?.images?.logo ?? entry.image,
    printedTotal: matchedSet?.printedTotal,
    total: matchedSet?.total,
    ptcgioSetId: matchedSet?.id,
    legalities: matchedSet?.legalities,
    products: extractProductsFromArticle(pokebeachContent),
    cards: cards.map((card) => ({
      id: card.id,
      name: card.name,
      number: card.number,
      rarity: card.rarity,
      supertype: card.supertype,
      subtypes: card.subtypes,
      hp: card.hp,
      types: card.types,
      artist: card.artist,
      imageSmall: card.images?.small,
      imageLarge: card.images?.large,
      tcgplayerUrl: card.tcgplayer?.url,
      cardmarketUrl: card.cardmarket?.url
    })),
    sources: [
      {
        label: 'PokéBeach',
        url: entry.pokebeachUrl,
        confidence: 'community',
        notes: pokebeachHtml.status === 'fulfilled' ? 'Parsed article HTML for product names.' : 'Fetch failed during ingestion; URL retained as source reference.'
      },
      {
        label: 'Pokemon.com',
        url: entry.pokemonUrl,
        confidence: 'official',
        notes: pokemonHtml.status === 'fulfilled' ? 'Parsed official news content for release context.' : 'Fetch failed during ingestion; URL retained as source reference.'
      },
      ...(entry.pressUrl
        ? [{
            label: 'Pokemon Press' as const,
            url: entry.pressUrl,
            confidence: 'official' as const,
            notes: 'Official release schedule reference.'
          }]
        : []),
      ...(matchedSet
        ? [{
            label: 'Pokemon TCG API' as const,
            url: `https://api.pokemontcg.io/v2/sets/${matchedSet.id}`,
            confidence: 'api' as const,
            notes: `Matched ${cards.length} cards from the public Pokémon TCG API.`
          }]
        : [])
    ]
  };
}

async function main() {
  const manual = JSON.parse(await fs.readFile(manualPath, 'utf8')) as ManualSet[];
  const sets = await Promise.all(manual.map(buildSetRecord));
  sets.sort((a, b) => a.releaseDate.localeCompare(b.releaseDate));

  const dataset: Dataset = {
    generatedAt: new Date().toISOString(),
    sets
  };

  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(outPath, JSON.stringify(dataset, null, 2));
  console.log(`Wrote ${sets.length} set records to ${outPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
