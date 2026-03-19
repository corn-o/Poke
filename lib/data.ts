import fs from 'node:fs';
import path from 'node:path';
import { Dataset, SetRecord } from './schema';

const datasetPath = path.join(process.cwd(), 'data', 'generated', 'sets.json');

export function readDataset(): Dataset {
  const raw = fs.readFileSync(datasetPath, 'utf8');
  return JSON.parse(raw) as Dataset;
}

export function getUpcomingSets(): SetRecord[] {
  const today = new Date().toISOString().slice(0, 10);
  return readDataset().sets
    .filter((set) => set.releaseDate >= today)
    .sort((a, b) => a.releaseDate.localeCompare(b.releaseDate));
}

export function getSetBySlug(slug: string): SetRecord | undefined {
  return readDataset().sets.find((set) => set.slug === slug);
}
