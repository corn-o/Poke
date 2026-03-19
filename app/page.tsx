import { SetCard } from '../components/SetCard';
import { getUpcomingSets, readDataset } from '../lib/data';

export const revalidate = 3600;

export default function HomePage() {
  const sets = getUpcomingSets();
  const dataset = readDataset();

  return (
    <main className="page">
      <section className="hero">
        <span className="kicker">Upcoming Pokémon TCG releases</span>
        <h1>Latest upcoming sets, organized by release date.</h1>
        <p>
          This dataset combines community reporting from PokéBeach, official release coverage from Pokemon.com,
          and structured set/card metadata from the Pokémon TCG API. The nearest upcoming release appears first.
        </p>
        <p className="small">Last generated: {new Date(dataset.generatedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })} UTC</p>
      </section>

      <section className="grid">
        {sets.map((set) => (
          <SetCard key={set.slug} set={set} />
        ))}
      </section>
    </main>
  );
}
