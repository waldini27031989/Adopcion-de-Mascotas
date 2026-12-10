// Generates src/data/seed/zones.json from data/source/barrios_cochabamba.json (D-41, 02 §7).
// Run by hand: npm run build:zones
import { readFileSync, writeFileSync } from 'node:fs';
import { buildZones } from './zones-lib.mjs';

const source = new URL('../data/source/barrios_cochabamba.json', import.meta.url);
const target = new URL('../src/data/seed/zones.json', import.meta.url);

const records = JSON.parse(readFileSync(source, 'utf8'));
const zones = buildZones(records);
writeFileSync(target, `${JSON.stringify(zones, null, 2)}\n`);
console.log(`${records.length} records -> ${zones.length} zones`);
