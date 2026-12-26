// Landlord data and the incident log. Stored in this browser (localStorage) - no accounts, no server database.
import Papa from 'papaparse';
import { TRADES, tradeById, type TradeId } from './trades.ts';

export type Provider = { name: string; phone: string; trade: string; examples: string };

export type LogRow = {
  id: string;
  time: string;
  tenant_message: string;
  details: string;
  photo: 'yes' | 'no';
  trade: string;
  matched_by: 'keyword rule' | 'model' | 'none';
  provider: string;
  status: 'open' | 'fixed' | 'not fixed' | 'needs landlord';
  reason: string;
};

const P_KEY = 'providers.v2';
const L_KEY = 'log.v1';

// Demo rows so the tenant chat works before the landlord fills anything in.
export const DEMO_PROVIDERS: Provider[] = TRADES.map((t, i) => ({
  name: `Demo ${t.label}`,
  phone: `050-00000${String(i + 1).padStart(2, '0')}`,
  trade: t.id,
  examples: t.examples,
}));

export function loadProviders(): Provider[] {
  try {
    const raw = localStorage.getItem(P_KEY);
    if (raw) return JSON.parse(raw) as Provider[];
  } catch { /* fall through */ }
  return DEMO_PROVIDERS;
}
export const saveProviders = (p: Provider[]) => localStorage.setItem(P_KEY, JSON.stringify(p));

export function loadLog(): LogRow[] {
  try { return JSON.parse(localStorage.getItem(L_KEY) || '[]') as LogRow[]; } catch { return []; }
}
export function upsertLog(row: LogRow) {
  const all = loadLog().filter((r) => r.id !== row.id);
  localStorage.setItem(L_KEY, JSON.stringify([row, ...all]));
}
export const clearLog = () => localStorage.removeItem(L_KEY);

export const PROVIDER_COLUMNS = ['name', 'phone', 'trade', 'examples'] as const;

export function providersToCsv(rows: Provider[]): string {
  return Papa.unparse(rows, { columns: [...PROVIDER_COLUMNS] });
}

// Parses the landlord's file in code. Rows with an unknown trade or no phone are rejected and reported.
export function parseProvidersCsv(text: string): { ok: Provider[]; rejected: string[] } {
  const out = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true });
  const ok: Provider[] = [];
  const rejected: string[] = [];
  out.data.forEach((r, i) => {
    const name = (r.name || '').trim();
    const phone = (r.phone || '').trim();
    const tradeRaw = (r.trade || '').trim().toLowerCase();
    const trade = TRADES.find((t) => t.id === tradeRaw || t.label.toLowerCase() === tradeRaw)?.id;
    if (!trade) return rejected.push(`row ${i + 2}: unknown trade "${r.trade ?? ''}"`);
    if (!name && !phone) return; // empty template row
    if (phone.replace(/\D/g, '').length < 9) return rejected.push(`row ${i + 2}: phone "${phone}" is not valid`);
    ok.push({ name: name || tradeById(trade)!.label, phone, trade, examples: (r.examples || '').trim() });
  });
  return { ok, rejected };
}

export function logToCsv(rows: LogRow[]): string {
  return Papa.unparse(rows);
}

export function download(filename: string, text: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF' + text], { type: 'text/csv;charset=utf-8' }));
  a.download = filename;
  a.click();
}

// 050-1234567 -> 972501234567 (wa.me needs the international format, digits only).
export function waNumber(phone: string): string {
  const d = phone.replace(/\D/g, '');
  if (d.startsWith('972')) return d;
  if (d.startsWith('0')) return '972' + d.slice(1);
  return d;
}

export function providersFor(providers: Provider[], trade: TradeId): Provider[] {
  return providers.filter((p) => p.trade === trade && p.phone.trim());
}
