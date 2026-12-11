import { readFileSync, readdirSync } from 'node:fs';

const read = url => JSON.parse(readFileSync(url,'utf8'));

export function readThemes() {
  const dir = new URL('./data/', import.meta.url);
  const firstYear = theme => Math.min(...theme.scenes.map(scene => scene.startYear));
  return readdirSync(dir).filter(name => name.endsWith('.json')).sort()
    .map(name => read(new URL(name, dir))).sort((a,b) => firstYear(a) - firstYear(b));
}

export function readPlates() {
  const dir = new URL('./media/', import.meta.url);
  const manifests = readdirSync(dir).filter(name => name.endsWith('-plates.json')).sort();
  return ['manifest.json', ...manifests].flatMap(name => read(new URL(name, dir)));
}
