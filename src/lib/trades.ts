// Deterministic part: the fixed list of trades and the keyword rules.
// A tenant message is assigned in code only when it points to exactly ONE trade.

export type TradeId =
  | 'plumber' | 'electrician' | 'locksmith' | 'ac' | 'appliance' | 'handyman' | 'mold' | 'committee';

export type Trade = { id: TradeId; label: string; keywords: string[]; detailsQuestion: string; examples: string };

export const TRADES: Trade[] = [
  { id: 'plumber', label: 'Plumber',
    keywords: ['water', 'leak', 'leaking', 'leaks', 'drip', 'dripping', 'pipe', 'drain', 'blocked', 'clogged', 'toilet', 'tap', 'faucet', 'sink', 'boiler', 'hot water', 'flood', 'flooding', 'מים', 'נזיל', 'דולף', 'מטפטף', 'טפטוף', 'סתימ', 'סתום', 'צינור', 'אסלה', 'ניאגרה', 'ברז', 'כיור', 'דוד', 'מים חמים', 'הצפה'],
    detailsQuestion: 'Where exactly is it (room, which fixture), and how much water is there? Please attach a photo.',
    examples: 'leak under sink; blocked drain; running toilet; boiler not heating' },
  { id: 'electrician', label: 'Electrician',
    keywords: ['electricity', 'electric', 'power', 'outlet', 'socket', 'fuse', 'breaker', 'short circuit', 'sparks', 'חשמל', 'שקע', 'קצר', 'פקק', 'נתיך'],
    detailsQuestion: 'Which rooms or sockets are affected, and did a switch in the fuse box go down? Please attach a photo of the fuse box.',
    examples: 'no power in part of the apartment; socket not working; breaker keeps tripping' },
  { id: 'locksmith', label: 'Locksmith',
    keywords: ['lock', 'locked', 'key', 'keys', 'cylinder', 'מנעול', 'מפתח', 'צילינדר', 'נעול'],
    detailsQuestion: 'Which door is it, and can you get in and out right now? Please attach a photo of the lock.',
    examples: 'door lock stuck; lost key; locked out' },
  { id: 'ac', label: 'AC technician',
    keywords: ['ac', 'a/c', 'air conditioner', 'air conditioning', 'aircon', 'מזגן', 'מיזוג'],
    detailsQuestion: 'What is the brand and model (sticker on the unit), and what exactly happens: noise, no cooling, dripping? Please attach a photo.',
    examples: 'AC not cooling; AC makes noise; AC drips water' },
  { id: 'appliance', label: 'Appliance technician',
    keywords: ['oven', 'stove', 'fridge', 'refrigerator', 'freezer', 'washing machine', 'dishwasher', 'dryer', 'microwave', 'תנור', 'כיריים', 'מקרר', 'מקפיא', 'מכונת כביסה', 'מדיח', 'מייבש'],
    detailsQuestion: 'What is the brand and model number (sticker on the appliance), and what exactly happens when you turn it on? Please attach a photo of the sticker.',
    examples: 'oven turns on but does not heat; fridge not cooling; washing machine does not spin' },
  { id: 'handyman', label: 'Handyman',
    keywords: ['bulb', 'shelf', 'handle', 'hinge', 'shutter', 'blinds', 'cabinet', 'closet', 'window', 'נורה', 'מדף', 'ידית', 'ציר', 'תריס', 'ארון', 'חלון'],
    detailsQuestion: 'Which room and which item is it, and what exactly is broken? Please attach a photo.',
    examples: 'broken shutter; cabinet door fell; door handle loose' },
  { id: 'mold', label: 'Mold / damp / paint',
    keywords: ['mold', 'mould', 'damp', 'dampness', 'paint', 'peeling', 'עובש', 'רטיבות', 'צבע', 'מתקלף'],
    detailsQuestion: 'Which wall, how big is the area (in cm), and is the wall wet or next to a bathroom or outside wall? Please attach a photo.',
    examples: 'mold on wall; damp stain on ceiling; paint peeling' },
  { id: 'committee', label: 'Building committee',
    keywords: ['intercom', 'elevator', 'lift', 'stairwell', 'lobby', 'neighbor', 'neighbour', 'roof', 'אינטרקום', 'מעלית', 'חדר מדרגות', 'לובי', 'שכן', 'ועד', 'גג'],
    detailsQuestion: 'Is it only in your apartment or in the whole building? Please attach a photo.',
    examples: 'intercom not working; elevator stuck; water from the neighbor upstairs' },
];

export const TRADE_IDS = TRADES.map((t) => t.id);
export const tradeById = (id: string) => TRADES.find((t) => t.id === id);

const isHebrew = (s: string) => /[\u0590-\u05FF]/.test(s);

// English keywords match whole words ("lock" must not match "blocked"). Hebrew matches as a substring (prefixes like ה/ב).
export function hasPhrase(text: string, phrase: string): boolean {
  const t = text.toLowerCase();
  const p = phrase.toLowerCase().trim();
  if (!p) return false;
  if (isHebrew(p)) return t.includes(p);
  const esc = p.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9])${esc}([^a-z0-9]|$)`).test(t);
}

export type ProviderLike = { trade: string; examples: string };

// Returns every trade the text points to: built-in keywords + the landlord's own examples.
export function matchTrades(text: string, providers: ProviderLike[] = []): TradeId[] {
  const hits = new Set<TradeId>();
  for (const t of TRADES) if (t.keywords.some((k) => hasPhrase(text, k))) hits.add(t.id);
  for (const p of providers) {
    if (!tradeById(p.trade)) continue;
    const phrases = p.examples.split(/[;,\n]/).map((s) => s.trim()).filter((s) => s.length >= 4);
    if (phrases.some((ph) => hasPhrase(text, ph))) hits.add(p.trade as TradeId);
  }
  return [...hits];
}
