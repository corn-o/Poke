import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pokémon Upcoming Sets',
  description: 'Combined Pokémon TCG upcoming set tracker sourced from PokéBeach, Pokemon.com, and pokemontcg.io.'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
