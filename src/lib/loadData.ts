import Papa from 'papaparse';

export type Row = Record<string, unknown>;

// Loads a CSV or JSON file from /public/data (e.g. loadData('/data/sample.csv')).
export async function loadData(path: string): Promise<Row[]> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
  const text = await res.text();
  if (path.toLowerCase().endsWith('.json')) {
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed : [parsed];
  }
  const out = Papa.parse<Row>(text, { header: true, skipEmptyLines: true, dynamicTyping: true });
  return out.data;
}
