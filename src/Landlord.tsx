import { useState } from 'react';
import { TRADES, tradeById } from './lib/trades';
import {
  DEMO_PROVIDERS, loadProviders, saveProviders, providersToCsv, parseProvidersCsv, download,
  loadLog, logToCsv, clearLog, type Provider,
} from './lib/store';

export default function Landlord() {
  const [rows, setRows] = useState<Provider[]>(loadProviders);
  const [note, setNote] = useState('');
  const [log, setLog] = useState(loadLog);

  function update(next: Provider[], msg = 'Saved.') {
    setRows(next);
    saveProviders(next);
    setNote(msg);
  }
  const edit = (i: number, field: keyof Provider, value: string) =>
    update(rows.map((r, j) => (j === i ? { ...r, [field]: value } : r)));

  async function onFile(file: File | undefined) {
    if (!file) return;
    const { ok, rejected } = parseProvidersCsv(await file.text());
    if (ok.length === 0) return setNote(`Nothing imported. ${rejected.join(' | ')}`);
    update(ok, `Imported ${ok.length} rows.${rejected.length ? ' Rejected: ' + rejected.join(' | ') : ''}`);
  }

  const template = TRADES.map((t) => ({ name: '', phone: '', trade: t.id, examples: t.examples }));
  const flagged = log.filter((r) => r.status === 'needs landlord').length;

  return (
    <section>
      <h2>1. Your service providers</h2>
      <p className="hint">
        One-time setup. The agent sends each tenant problem to the provider of the matching trade.
        "Examples" are problems this provider handles; the agent also matches on them. Saved in this browser only.
      </p>
      <div className="row">
        <button onClick={() => download('providers-template.csv', providersToCsv(template))}>Download template (CSV)</button>
        <label className="btn">Upload filled file<input type="file" accept=".csv" hidden onChange={(e) => onFile(e.target.files?.[0])} /></label>
        <button onClick={() => update([...rows, { name: '', phone: '', trade: 'plumber', examples: '' }])}>+ Add row</button>
        <button onClick={() => update(DEMO_PROVIDERS, 'Reset to demo providers.')}>Reset to demo</button>
        <span className="hint">{note}</span>
      </div>
      <table>
        <thead><tr><th>Name</th><th>Phone</th><th>Trade</th><th>Examples of problems</th><th></th></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td><input value={r.name} onChange={(e) => edit(i, 'name', e.target.value)} /></td>
              <td><input value={r.phone} onChange={(e) => edit(i, 'phone', e.target.value)} placeholder="050-1234567" /></td>
              <td>
                <select value={r.trade} onChange={(e) => edit(i, 'trade', e.target.value)}>
                  {TRADES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
              </td>
              <td><input className="wide" value={r.examples} onChange={(e) => edit(i, 'examples', e.target.value)} /></td>
              <td><button onClick={() => update(rows.filter((_, j) => j !== i))}>✕</button></td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>2. Incident log</h2>
      <p className="hint">
        Every tenant report: was a provider found, was it fixed, and if not, why.
        {flagged > 0 && <b className="error"> {flagged} need your attention (red).</b>}
      </p>
      <div className="row">
        <button onClick={() => setLog(loadLog())}>Refresh</button>
        <button disabled={!log.length} onClick={() => download('incident-log.csv', logToCsv(log))}>Download log (CSV)</button>
        <button disabled={!log.length} onClick={() => { clearLog(); setLog([]); }}>Clear log</button>
      </div>
      {log.length === 0 ? <p className="hint">No reports yet.</p> : (
        <table>
          <thead><tr><th>Time</th><th>Tenant wrote</th><th>Details</th><th>Photo</th><th>Trade</th><th>Matched by</th><th>Provider</th><th>Status</th><th>Reason</th></tr></thead>
          <tbody>
            {log.map((r) => (
              <tr key={r.id} className={r.status === 'needs landlord' ? 'red' : ''}>
                <td>{new Date(r.time).toLocaleString()}</td>
                <td dir="auto">{r.tenant_message}</td><td dir="auto">{r.details}</td><td>{r.photo}</td>
                <td>{tradeById(r.trade)?.label ?? '-'}</td><td>{r.matched_by}</td><td>{r.provider || '-'}</td>
                <td>{r.status}</td><td>{r.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
