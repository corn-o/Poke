# Pokémon Upcoming Sets

A Next.js app for tracking upcoming Pokémon TCG sets with a combined dataset sourced from:

- PokéBeach articles for product guides and early reporting
- Pokemon.com / Pokémon Press for official release confirmation
- pokemontcg.io for structured set and card data

## Scripts

```bash
npm install
npm run ingest
npm run dev
```

Netlify builds run `npm run build`, which triggers `prebuild` and regenerates `data/generated/sets.json`.
