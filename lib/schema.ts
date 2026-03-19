export type SourceRecord = {
  label: 'PokéBeach' | 'Pokemon.com' | 'Pokemon Press' | 'Pokemon TCG API';
  url: string;
  confidence: 'official' | 'community' | 'api';
  notes?: string;
};

export type ProductRecord = {
  name: string;
  category?: string;
  releaseDate?: string;
};

export type CardRecord = {
  id: string;
  name: string;
  number?: string;
  rarity?: string;
  supertype?: string;
  subtypes?: string[];
  hp?: string;
  types?: string[];
  artist?: string;
  imageSmall?: string;
  imageLarge?: string;
  tcgplayerUrl?: string;
  cardmarketUrl?: string;
};

export type SetRecord = {
  slug: string;
  name: string;
  releaseDate: string;
  series?: string;
  description?: string;
  image?: string;
  printedTotal?: number;
  total?: number;
  ptcgioSetId?: string;
  legalities?: Record<string, string>;
  products: ProductRecord[];
  cards: CardRecord[];
  sources: SourceRecord[];
};

export type Dataset = {
  generatedAt: string;
  sets: SetRecord[];
};
