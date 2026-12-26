// Runs the keyword rules (no model) on the 15 tenant messages from the log.
// Usage: node scripts/test-match.ts
import { readFileSync } from 'node:fs';
import Papa from 'papaparse';
import { matchTrades } from '../src/lib/trades.ts';

const EXPECTED: Record<string, string> = {
  '1': 'boiler', '2': 'plumber', '3': 'ac', '4': 'handyman', '5': 'leak|committee', '6': 'plumber', '7': 'locksmith',
  '8': 'plumber', '9': 'appliance', '10': 'boiler|plumber', '11': 'locksmith', '12': 'intercom', '13': 'electrician',
  '14': 'leak', '15': 'plumber',
};
const rows = Papa.parse<Record<string, string>>(readFileSync('public/data/incidents.csv', 'utf8'), { header: true, skipEmptyLines: true }).data;
let one = 0, right = 0, toModel = 0, wrong = 0;
for (const r of rows) {
  const hits = matchTrades(r.tenant_message);
  let verdict: string;
  if (hits.length === 1) { one++; if (EXPECTED[r.id].split('|').includes(hits[0])) { right++; verdict = 'OK (rule)'; } else { wrong++; verdict = `WRONG (expected ${EXPECTED[r.id]})`; } }
  else { toModel++; verdict = `-> model (${hits.length} trades matched)`; }
  console.log(`#${r.id} "${r.tenant_message}" => [${hits.join(', ')}] ${verdict}`);
}
console.log(`\nAssigned by rule: ${one}/15 (correct ${right}, wrong ${wrong}). Sent to the model: ${toModel}/15.`);
