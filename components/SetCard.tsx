import Link from 'next/link';
import { SetRecord } from '../lib/schema';

export function SetCard({ set }: { set: SetRecord }) {
  return (
    <Link className="card" href={`/set/${set.slug}`}>
      <span className="kicker">{set.releaseDate}</span>
      <h2>{set.name}</h2>
      <p className="small">{set.description}</p>
      <div className="statRow">
        <span>{set.series ?? 'Series TBD'}</span>
        <span>{set.total ? `${set.total} cards` : 'Card count TBD'}</span>
        <span>{set.products.length} tracked products</span>
      </div>
    </Link>
  );
}
