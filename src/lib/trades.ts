// Deterministic part: the fixed list of trades and the keyword rules.
// A tenant message is assigned in code only when it points to exactly ONE trade.

export type TradeId =
  | 'plumber' | 'leak' | 'waterproofing' | 'electrician' | 'ac' | 'boiler' | 'appliance' | 'shutter' | 'window' | 'mamad' | 'locksmith' | 'gas' | 'pest' | 'painter' | 'tiler' | 'handyman' | 'carpenter' | 'intercom' | 'committee';

// licensed: the law requires a licensed professional (electricity, gas, pest control). Never routed to a handyman.
export type Trade = { id: TradeId; label: string; licensed: boolean; keywords: string[]; detailsQuestion: string; examples: string };

// Trades and example issues come from the research on common repair issues in Israeli rentals (see README).
export const TRADES: Trade[] = [
  { id: 'plumber', label: 'Plumber', licensed: false,
    keywords: ['leak', 'leaking', 'leaks', 'drip', 'dripping', 'pipe', 'drain', 'blocked', 'clogged', 'toilet', 'tap', 'faucet', 'sink', 'sewage', 'water pressure', 'flood', 'flooding', 'נזיל', 'דולף', 'מטפטף', 'טפטוף', 'סתימ', 'סתום', 'צינור', 'אסלה', 'ניאגרה', 'ברז', 'כיור', 'ביוב', 'הצפה'],
    detailsQuestion: 'Where exactly is it (room, which fixture), and how much water is there? Please attach a photo.',
    examples: 'clogged sink, shower, toilet or drain; dripping faucet; running toilet; leaking pipe; leaking washing machine hose; sewage backup; low water pressure' },
  { id: 'leak', label: 'Leak detection specialist', licensed: false,
    keywords: ['ceiling', 'stain', 'damp', 'dampness', 'mold', 'mould', 'water bill', 'תקרה', 'כתם', 'רטיבות', 'עובש', 'חשבון מים'],
    detailsQuestion: 'Which wall or ceiling, how big is the area (in cm), is it wet to the touch, and is there a bathroom or another apartment behind or above it? Please attach a photo.',
    examples: 'hidden leak in wall or floor; damp stain on ceiling from the apartment above; mold on a wall; unexplained rise in water bill' },
  { id: 'waterproofing', label: 'Waterproofing contractor', licensed: false,
    keywords: ['roof', 'rain', 'balcony', 'waterproofing', 'sealing', 'גג', 'גשם', 'מרפסת', 'איטום'],
    detailsQuestion: 'Where does the water come in, and does it happen only when it rains? Please attach a photo.',
    examples: 'roof leak in winter; rain coming through an outside wall or around windows; shower sealing leaking to the unit below; balcony leak' },
  { id: 'electrician', label: 'Licensed electrician', licensed: true,
    keywords: ['electricity', 'power', 'outlet', 'socket', 'fuse', 'breaker', 'short circuit', 'sparks', 'rcd', 'switch', 'electrical panel', 'חשמל', 'שקע', 'קצר', 'פחת', 'מפסק', 'נתיך'],
    detailsQuestion: 'Which rooms or sockets are affected, and did a switch in the electrical panel go down? Attach a photo of the panel.',
    examples: 'RCD (pachat) keeps tripping; breaker trips; dead or burnt socket or switch; no power in part or all of the apartment' },
  { id: 'ac', label: 'AC technician', licensed: false,
    keywords: ['ac', 'a/c', 'air conditioner', 'air conditioning', 'aircon', 'מזגן', 'מיזוג'],
    detailsQuestion: 'What is the brand and model (sticker on the unit), and what exactly happens: no cooling, dripping, noise, smell, not turning on? Please attach a photo.',
    examples: 'AC not cooling or heating; water dripping from indoor unit; AC not turning on; noise or bad smell; gas refill' },
  { id: 'boiler', label: 'Water heater (boiler) technician', licensed: false,
    keywords: ['boiler', 'hot water', 'water heater', 'solar heater', 'דוד', 'מים חמים', 'בוילר'],
    detailsQuestion: 'Is it a solar or electric boiler, is there no hot water at all or only lukewarm, and is anything leaking or tripping the electricity? Please attach a photo.',
    examples: 'no hot water; water not heating; boiler trips electricity when switched on; leaking boiler; limescale' },
  { id: 'appliance', label: 'Home appliance technician', licensed: false,
    keywords: ['oven', 'fridge', 'refrigerator', 'freezer', 'washing machine', 'dishwasher', 'dryer', 'microwave', 'תנור', 'מקרר', 'מקפיא', 'מכונת כביסה', 'מדיח', 'מייבש'],
    detailsQuestion: 'What is the brand and model number (sticker on the appliance), and what exactly happens when you turn it on? Attach a photo of the sticker.',
    examples: 'washing machine not draining or spinning; fridge not cooling; oven not heating; dishwasher not draining' },
  { id: 'shutter', label: 'Shutter technician', licensed: false,
    keywords: ['shutter', 'shutters', 'blinds', 'slats', 'תריס'],
    detailsQuestion: 'Is it electric or manual, which room, and what happens: stuck, torn strap, slats detached, motor silent? Please attach a photo.',
    examples: 'electric shutter stuck; torn shutter strap; broken slats; shutter motor failure; shutter off its track' },
  { id: 'window', label: 'Aluminum / window technician', licensed: false,
    keywords: ['window', 'sliding door', 'חלון', 'ויטרינה'],
    detailsQuestion: 'Which window or sliding door, and what happens: stuck, off the track, broken handle, lets in rain? Please attach a photo.',
    examples: 'sliding window or door stuck or off track; broken window handle; worn window seals' },
  { id: 'mamad', label: 'Mamad (safe room) metalworker', licensed: false,
    keywords: ['mamad', 'safe room', 'blast door', 'blast window', 'ממ"ד', 'ממד', 'מרחב מוגן'],
    detailsQuestion: 'Is it the steel window or the door, and what happens: will not close fully, handle broken, hard to move? Please attach a photo.',
    examples: 'mamad steel window stuck or not closing; mamad handle or bolts broken; mamad door hard to close' },
  { id: 'locksmith', label: 'Locksmith', licensed: false,
    keywords: ['lock', 'locked', 'key', 'keys', 'cylinder', 'מנעול', 'מפתח', 'צילינדר', 'נעול'],
    detailsQuestion: 'Which door is it, and can you get in and out and lock the apartment right now? Please attach a photo.',
    examples: 'locked out; lost keys; jammed or worn cylinder; front door lock problem' },
  { id: 'gas', label: 'Licensed gas technician', licensed: true,
    keywords: ['gas', 'cooktop', 'burner', 'burners', 'גז', 'כיריים'],
    detailsQuestion: 'Is there a smell of gas right now? Which appliance is it, and what happens? Please attach a photo.',
    examples: 'cooktop burner not igniting; gas smell; connecting or disconnecting a gas cooktop; replacing gas hose' },
  { id: 'pest', label: 'Licensed pest control', licensed: true,
    keywords: ['cockroach', 'cockroaches', 'roaches', 'ants', 'bed bugs', 'bedbugs', 'mice', 'mouse', 'rats', 'rodents', 'pests', 'מקק', 'תיקנ', 'נמלים', 'פשפש', 'עכבר', 'חולד', 'מזיק'],
    detailsQuestion: 'Which pest, in which rooms, and how many do you see per day? Please attach a photo.',
    examples: 'cockroaches; ants; bed bugs; rodents' },
  { id: 'painter', label: 'Painter / plasterer', licensed: false,
    keywords: ['paint', 'peeling', 'plaster', 'repaint', 'צבע', 'מתקלף', 'טיח'],
    detailsQuestion: 'Which wall or ceiling, how big is the area, and was there damp or a leak there before? Please attach a photo.',
    examples: 'peeling paint; falling ceiling plaster; holes and cracks to patch; repainting' },
  { id: 'tiler', label: 'Tiler / grout specialist', licensed: false,
    keywords: ['tile', 'tiles', 'grout', 'silicone', 'אריח', 'מרצפ', 'בלטה', 'רובה', 'סיליקון'],
    detailsQuestion: 'Which room, how many tiles or how long a line, and is anything loose or sharp? Please attach a photo.',
    examples: 'cracked or loose floor tiles; missing or black grout; failed silicone around shower or sink' },
  { id: 'handyman', label: 'Handyman', licensed: false,
    keywords: ['bulb', 'shelf', 'curtain', 'towel bar', 'light fitting', 'furniture', 'נורה', 'מדף', 'וילון', 'מתלה'],
    detailsQuestion: 'Which room and which item is it, and what exactly is broken? Please attach a photo.',
    examples: 'loose cabinet hinge; curtain rod, shelf or towel bar; replacing a light fitting; furniture assembly' },
  { id: 'carpenter', label: 'Carpenter', licensed: false,
    keywords: ['cabinet', 'cabinets', 'wardrobe', 'closet', 'door frame', 'ארון', 'משקוף'],
    detailsQuestion: 'Which piece (kitchen cabinet, wardrobe, inside door), and what exactly is broken or swollen? Please attach a photo.',
    examples: 'swollen kitchen cabinet; inside door sticking or broken frame; wardrobe door or hinge broken' },
  { id: 'intercom', label: 'Intercom technician', licensed: false,
    keywords: ['intercom', 'buzzer', 'door code', 'אינטרקום', 'קודן'],
    detailsQuestion: 'Is it only your handset or the whole building, and what does not work: ringing, talking, opening the door? Please attach a photo.',
    examples: 'intercom handset not ringing; door release not working; door-code panel fault' },
  { id: 'committee', label: 'Building committee', licensed: false,
    keywords: ['elevator', 'lift', 'stairwell', 'lobby', 'neighbor', 'neighbour', 'מעלית', 'חדר מדרגות', 'לובי', 'שכן', 'ועד'],
    detailsQuestion: 'Is it only in your apartment or in the shared parts of the building? Please attach a photo.',
    examples: 'elevator stuck; stairwell light; problem coming from a neighbor or the shared parts of the building' },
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
