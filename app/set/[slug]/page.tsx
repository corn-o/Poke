import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSetBySlug, readDataset } from '../../../lib/data';

export const revalidate = 3600;

export function generateStaticParams() {
  return readDataset().sets.map((set) => ({ slug: set.slug }));
}

export default async function SetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const set = getSetBySlug(slug);

  if (!set) {
    notFound();
  }

  return (
    <main className="page">
      <header className="nav">
        <Link href="/" className="backLink">← All upcoming sets</Link>
        <span className="small">Release date: {set.releaseDate}</span>
      </header>

      <section className="hero">
        <span className="kicker">{set.series ?? 'Series TBD'}</span>
        <h1>{set.name}</h1>
        <p>{set.description}</p>
        <div className="statRow">
          <span>{set.ptcgioSetId ? `TCG API set ID: ${set.ptcgioSetId}` : 'No API set ID yet'}</span>
          <span>{set.total ? `${set.total} total cards` : 'Card list not published yet'}</span>
          <span>{set.products.length} related products</span>
        </div>
      </section>

      <section className="columns">
        <div className="panel">
          <h2>Cards in the set</h2>
          <p className="small">
            Cards are pulled from the public Pokémon TCG API when the set exists there. For unreleased sets, this section may remain empty until the API publishes card records.
          </p>
          <div className="cardGrid">
            {set.cards.length > 0 ? (
              set.cards.map((card) => (
                <article className="cardTile" key={card.id}>
                  {card.imageLarge ? <img src={card.imageLarge} alt={card.name} /> : null}
                  <div>
                    <strong>{card.name}</strong>
                    <div className="small">#{card.number ?? 'TBD'} {card.rarity ? `• ${card.rarity}` : ''}</div>
                  </div>
                  <div className="small">
                    <div>{card.supertype ?? 'Unknown type'}{card.hp ? ` • ${card.hp} HP` : ''}</div>
                    <div>{card.types?.join(', ') ?? 'Type TBD'}</div>
                    <div>{card.artist ? `Artist: ${card.artist}` : 'Artist TBD'}</div>
                  </div>
                </article>
              ))
            ) : (
              <div className="panel">
                <strong>No card records available yet.</strong>
                <p className="small">Keep the ingestion script running periodically and this page will fill in as pokemontcg.io publishes the set.</p>
              </div>
            )}
          </div>
        </div>

        <aside className="meta">
          <section className="panel">
            <h2>Tracked products</h2>
            <div className="productList small">
              {set.products.length > 0 ? set.products.map((product) => (
                <div key={product.name}>
                  <strong>{product.name}</strong>
                  <div>{product.category ?? 'Product'}</div>
                </div>
              )) : <p>No products parsed from PokéBeach yet.</p>}
            </div>
          </section>

          <section className="panel">
            <h2>Sources</h2>
            <div className="sourceList small">
              {set.sources.map((source) => (
                <div key={`${source.label}-${source.url}`}>
                  <strong>{source.label}</strong>
                  <div>{source.notes}</div>
                  <a href={source.url} target="_blank" rel="noreferrer">{source.url}</a>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </section>
    </main>
  );
}
