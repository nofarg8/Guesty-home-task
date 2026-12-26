import { useEffect, useRef, useState } from 'react';
import { decide } from './lib/agent';
import { tradeById, type TradeId } from './lib/trades';
import { loadProviders, providersFor, upsertLog, waNumber, type LogRow, type Provider } from './lib/store';

type Msg = { from: 'agent' | 'tenant'; text: string; photo?: string; provider?: Provider; wa?: string };
// The conversation is a fixed state machine in code. The model only helps pick the trade.
type Step = 'describe' | 'clarify' | 'details' | 'photo' | 'followup' | 'whyNot' | 'done';

const HELLO = 'Hi! What is the problem in the apartment? Describe it in your own words. You can also attach a photo.';
const REASONS = ["The professional didn't answer", 'Not available in the next days', "Came but couldn't fix it", 'Other'];

export default function Tenant() {
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'agent', text: HELLO }]);
  const [step, setStep] = useState<Step>('describe');
  const [input, setInput] = useState('');
  const [photo, setPhoto] = useState('');
  const [busy, setBusy] = useState(false);
  const row = useRef<LogRow | null>(null);
  const tried = useRef(0); // index of the provider offered, within the trade
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, busy]);

  const say = (m: Msg) => setMsgs((all) => [...all, m]);
  const save = (patch: Partial<LogRow>) => { row.current = { ...row.current!, ...patch }; upsertLog(row.current); };

  function escalate(reason: string) {
    save({ status: 'needs landlord', reason });
    say({ from: 'agent', text: `I could not solve this myself (${reason}). I marked it in red for the landlord so they contact you. If there is danger (fire, gas smell, flooding, electric sparks), leave and call emergency services.` });
    setStep('done');
  }

  function offer(trade: TradeId) {
    const list = providersFor(loadProviders(), trade);
    const p = list[tried.current];
    const label = tradeById(trade)!.label;
    if (!p) return escalate(tried.current === 0 ? `no ${label} in the landlord's list` : `no other ${label} in the landlord's list`);
    const r = row.current!;
    const text = `Hello ${p.name}, I am a tenant and need a ${label}.\nProblem: ${r.tenant_message}\nDetails: ${r.details || '-'}\n${r.photo === 'yes' ? 'I will send a photo here.' : ''}\nWhen can you come?`;
    save({ provider: `${p.name} ${p.phone}`, status: 'open', reason: '' });
    if (trade === 'gas') say({ from: 'agent', text: 'Safety first: if you smell gas, close the gas valve, open the windows, do not touch light switches, leave the apartment and call the emergency line of your gas company.' });
    say({
      from: 'agent', provider: p, wa: `https://wa.me/${waNumber(p.phone)}?text=${encodeURIComponent(text)}`,
      text: `This is a job for: ${label}. The landlord's ${label} is ${p.name}, ${p.phone}. Send them the message below${r.photo === 'yes' ? ' and add your photo in the WhatsApp chat' : ''}. Then tell me how it went.`,
    });
    setStep('followup');
  }

  async function send() {
    const text = input.trim();
    if ((!text && !photo) || busy) return;
    say({ from: 'tenant', text, photo: photo || undefined });
    const hadPhoto = !!photo;
    setInput(''); setPhoto('');

    if (step === 'describe' || step === 'clarify') {
      const first = step === 'describe';
      if (first) {
        tried.current = 0;
        row.current = { id: String(Date.now()), time: new Date().toISOString(), tenant_message: text, details: '', photo: hadPhoto ? 'yes' : 'no', trade: '', matched_by: 'none', provider: '', status: 'open', reason: '' };
      } else {
        row.current = { ...row.current!, tenant_message: `${row.current!.tenant_message} | ${text}`, photo: hadPhoto ? 'yes' : row.current!.photo };
      }
      upsertLog(row.current);
      setBusy(true);
      const d = await decide(row.current.tenant_message, loadProviders());
      setBusy(false);
      if (d.kind === 'assigned') {
        save({ trade: d.trade, matched_by: d.by });
        say({ from: 'agent', text: `Got it. One question so the professional comes prepared: ${tradeById(d.trade)!.detailsQuestion}` });
        return setStep('details');
      }
      if (first) { say({ from: 'agent', text: d.question }); return setStep('clarify'); }
      return escalate('the problem was not clear after a second explanation');
    }
    // The photo is requested twice (in the details question, then once more). After that the flow goes on without it.
    if (step === 'details') {
      save({ details: text, photo: hadPhoto ? 'yes' : row.current!.photo });
      if (row.current!.photo === 'no') {
        say({ from: 'agent', text: 'Thanks. Please attach a photo of the problem with the 📷 button, so the professional brings the right parts. If you really cannot, write "no photo".' });
        return setStep('photo');
      }
      return offer(row.current!.trade as TradeId);
    }
    if (step === 'photo') {
      if (hadPhoto) save({ photo: 'yes' });
      else say({ from: 'agent', text: 'OK, continuing without a photo.' });
      return offer(row.current!.trade as TradeId);
    }
  }

  function followup(fixed: boolean) {
    say({ from: 'tenant', text: fixed ? 'Fixed' : 'Not fixed' });
    if (fixed) { save({ status: 'fixed', reason: '' }); say({ from: 'agent', text: 'Great, I recorded it as fixed for the landlord.' }); return setStep('done'); }
    say({ from: 'agent', text: 'Sorry to hear. Why was it not fixed?' });
    setStep('whyNot');
  }
  function whyNot(reason: string) {
    say({ from: 'tenant', text: reason });
    save({ status: 'not fixed', reason });
    if (reason === REASONS[0] || reason === REASONS[1]) { tried.current += 1; return offer(row.current!.trade as TradeId); }
    escalate(reason);
  }
  function restart() { setMsgs([{ from: 'agent', text: HELLO }]); setStep('describe'); row.current = null; }

  function onPhoto(f: File | undefined) {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(String(reader.result));
    reader.readAsDataURL(f);
  }

  const typing = step === 'describe' || step === 'clarify' || step === 'details' || step === 'photo';
  return (
    <section className="chat">
      <div className="msgs">
        {msgs.map((m, i) => (
          <div key={i} className={`msg ${m.from}`} dir="auto">
            {m.text}
            {m.photo && <img src={m.photo} alt="attached" />}
            {m.provider && (
              <div className="row">
                <a className="btn primary" href={m.wa} target="_blank" rel="noreferrer">Send WhatsApp to {m.provider.name}</a>
                <a className="btn" href={`tel:${m.provider.phone.replace(/[^\d+]/g, '')}`}>Call {m.provider.phone}</a>
              </div>
            )}
          </div>
        ))}
        {busy && <div className="msg agent">…</div>}
        <div ref={end} />
      </div>
      {typing && (
        <form className="row" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <input className="wide" dir="auto" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Write here…" autoFocus />
          <label className="btn">{photo ? '📷 ✓' : '📷 Photo'}<input type="file" accept="image/*" hidden onChange={(e) => onPhoto(e.target.files?.[0])} /></label>
          <button className="primary" disabled={busy}>Send</button>
        </form>
      )}
      {step === 'followup' && (
        <div className="row"><span>Did the professional come and fix it?</span>
          <button onClick={() => followup(true)}>Yes, fixed</button><button onClick={() => followup(false)}>No</button></div>
      )}
      {step === 'whyNot' && <div className="row">{REASONS.map((r) => <button key={r} onClick={() => whyNot(r)}>{r}</button>)}</div>}
      {step === 'done' && <div className="row"><button onClick={restart}>Report another problem</button></div>}
    </section>
  );
}
