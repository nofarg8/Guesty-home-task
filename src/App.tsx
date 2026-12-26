import { useEffect, useState } from 'react';
import { loadData, type Row } from './lib/loadData';
import { askText } from './lib/llm';

export default function App() {
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState('');
  const [llm, setLlm] = useState('');

  useEffect(() => {
    loadData('/data/incidents.csv').then(setRows).catch((e) => setError(String(e)));
  }, []);

  async function testLlm() {
    setLlm('...');
    try {
      setLlm(await askText('Reply with the single word: ok'));
    } catch (e) {
      setLlm(`Error: ${String(e)}`);
    }
  }

  const columns = rows[0] ? Object.keys(rows[0]) : [];

  return (
    <main>
      <h1>Product Builder Assignment</h1>
      {error && <p className="error">{error}</p>}
      <p>{rows.length} rows loaded</p>
      {rows.length > 0 && (
        <table>
          <thead>
            <tr>{columns.map((c) => <th key={c}>{c}</th>)}</tr>
          </thead>
          <tbody>
            {rows.slice(0, 20).map((r, i) => (
              <tr key={i}>{columns.map((c) => <td key={c}>{String(r[c] ?? '')}</td>)}</tr>
            ))}
          </tbody>
        </table>
      )}
      <button onClick={testLlm}>Test LLM connection</button> <span>{llm}</span>
    </main>
  );
}
