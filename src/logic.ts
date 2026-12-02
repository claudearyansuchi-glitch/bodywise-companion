import { PRODUCTS, type Lang, type Product, type ProductKey, type Slot } from './data';

const DAY = 864e5;
export const KEY = 'bw-companion-v4';
export const BUFFER_DAYS = 4;
export const RING_DAYS = 90;

export type Verdict = 'less' | 'same' | 'more';
export interface Session { date: string; slot: Slot }
export interface State {
  product: ProductKey;
  start: string;
  packDays: number;
  packOpened: string;
  sessions: Session[];
  checks: Record<number, Verdict>;
  times: Partial<Record<Slot, string>>;
  voice: 'off' | Lang;
  sample: boolean;
  installSeen?: boolean;
}

export const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
export const today = () => iso(new Date());
export const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const daysBetween = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / DAY);
export const addDays = (s: string, n: number) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const fmt = (s: string) => parse(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
export const fmtDay = (s: string) => parse(s).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
export const to12 = (t?: string) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  return `${((h + 11) % 12) + 1}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h < 12 ? 'am' : 'pm'}`;
};

export const currentSlot = (p: Product, hour = new Date().getHours()): Slot =>
  p.slots.length === 2 ? (hour < 15 ? 'am' : 'pm') : 'day';

/* storage with in-memory fallback */
let mem: State | null = null;
export const load = (): State | null => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as State;
      if (s && PRODUCTS[s.product]) return s;
    }
  } catch { /* storage blocked or bad JSON */ }
  return mem;
};
export const save = (s: State | null) => {
  mem = s;
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch { /* in-memory only */ }
};

export const fresh = (product: ProductKey, start: string): State => {
  const p = PRODUCTS[product];
  const times: Partial<Record<Slot, string>> = {};
  for (const s of p.slots) times[s] = p.reminder[s];
  return { product, start, packDays: p.packDays, packOpened: start, sessions: [], checks: {}, times, voice: 'off', sample: false };
};

export type DayMark = 'full' | 'part' | 'miss' | 'today' | 'future';

export interface Stats {
  p: Product;
  day: number;
  week: number;
  daysLeft: number;
  fraction: number;
  reorder: string;
  doneToday: Slot[];
  slotNow: Slot;
  weekDone: number;
  weekGoal: number;
  ring: DayMark[];
  adherence: number; // 0..1 over days so far
  phase: string;
  quiet: boolean;
  checkedThisWeek: boolean;
  nextSunday: number; // days until the weekly check is due (0 = today)
  verdictLine: string;
  verdictTone: 'good' | 'neutral' | 'ask';
  lastVerdict?: Verdict;
}

export function stats(S: State, now = new Date()): Stats {
  const p = PRODUCTS[S.product];
  const t = iso(now);
  const day = Math.max(1, daysBetween(S.start, t) + 1);
  const week = Math.ceil(day / 7);
  const elapsed = Math.max(0, daysBetween(S.packOpened, t));
  const daysLeft = Math.max(0, S.packDays - elapsed);
  const fraction = Math.max(0, Math.min(1, daysLeft / S.packDays));
  const reorder = addDays(t, Math.max(0, daysLeft - BUFFER_DAYS));
  const of = p.slots.length;
  const count = (date: string) => Math.min(of, new Set(S.sessions.filter((s) => s.date === date).map((s) => s.slot)).size);
  const doneToday = S.sessions.filter((s) => s.date === t).map((s) => s.slot);
  let weekDone = 0;
  for (let i = 0; i < 7; i++) weekDone += count(addDays(t, -i));

  const ring: DayMark[] = Array.from({ length: RING_DAYS }, (_, i) => {
    const d = addDays(S.start, i);
    if (i + 1 > day) return 'future';
    const c = count(d);
    if (i + 1 === day) return c >= of ? 'full' : c > 0 ? 'part' : 'today';
    return c >= of ? 'full' : c > 0 ? 'part' : 'miss';
  });
  const past = Math.min(day, RING_DAYS);
  let sum = 0;
  for (let i = 0; i < past; i++) sum += count(addDays(S.start, i)) / of;
  const adherence = past ? sum / past : 0;

  const row = p.phase.find((r) => week >= r[0] && week <= r[1]) ?? p.phase[p.phase.length - 1];
  const dow = now.getDay();
  const v = verdict(S, week, p);
  return {
    p, day, week, daysLeft, fraction, reorder, doneToday, slotNow: currentSlot(p, now.getHours()),
    weekDone, weekGoal: 7 * of, ring, adherence, phase: row[2], quiet: week >= 3 && week <= 8,
    checkedThisWeek: !!S.checks[week], nextSunday: (7 - dow) % 7,
    verdictLine: v.line, verdictTone: v.tone, lastVerdict: v.last,
  };
}

/** Plain-language read of the weekly "less / same / more" answers. */
export function verdict(S: State, week: number, p: Product): { line: string; tone: 'good' | 'neutral' | 'ask'; title: string; last?: Verdict } {
  const ws = Object.keys(S.checks).map(Number).sort((a, b) => a - b);
  if (!ws.length) return { title: 'Your first check', line: `Take a photo and answer one question each Sunday. In a few weeks you will see the trend.`, tone: 'neutral' };
  const last = S.checks[ws[ws.length - 1]];
  let run = 0;
  for (let i = ws.length - 1; i >= 0 && S.checks[ws[i]] === 'less'; i--) run++;
  const word = p.concern;
  if (run >= 2) return { title: "It's working.", line: `${cap(word)} has been less for ${run} weeks running. Keep going exactly as you are.`, tone: 'good', last };
  if (last === 'less') return { title: 'A good sign.', line: `Less ${word} this week. One more week like this and it is a trend.`, tone: 'good', last };
  if (last === 'more') return week >= 6
    ? { title: 'Worth a word.', line: `You marked more ${word}. A quick chat with a Bodywise expert beats guessing.`, tone: 'ask', last }
    : { title: 'Early days.', line: `Early weeks can look worse before they look better. If it keeps going this way, ask an expert.`, tone: 'neutral', last };
  if (week <= 8) return { title: 'Same is normal.', line: `Same is the honest answer before month 2 or 3. Keep the routine and keep the photos coming.`, tone: 'neutral', last };
  return { title: 'Time to ask.', line: `Still the same after 2 months. This is a good moment to ask a Bodywise expert.`, tone: 'ask', last };
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function summary(S: State, st: Stats): string {
  const p = st.p;
  const ws = Object.keys(S.checks).map(Number).sort((a, b) => a - b);
  const lastThree = ws.slice(-3).map((w) => `W${w} ${S.checks[w]}`).join(', ');
  return [
    `${p.name}, week ${st.week}`,
    `Routine done on ${Math.round(st.adherence * 100)}% of days`,
    `${cap(p.concern)}: ${lastThree || 'no weekly checks yet'}`,
    `Started ${fmt(S.start)}`,
  ].join('\n');
}

export function sampleState(now = new Date()): State {
  const t = iso(now);
  const start = addDays(t, -40);
  const sessions: Session[] = [];
  for (let i = 40; i >= 1; i--) {
    const d = addDays(t, -i);
    if ([33, 26, 19, 18].includes(i)) continue; // a rough week, like real life
    sessions.push({ date: d, slot: 'am' });
    if (i % 4 !== 0) sessions.push({ date: d, slot: 'pm' });
  }
  sessions.push({ date: t, slot: 'am' });
  return {
    product: 'serum', start, packDays: 30, packOpened: addDays(t, -23), sessions,
    checks: { 1: 'same', 2: 'same', 3: 'same', 4: 'less', 5: 'less' },
    times: { am: '08:00', pm: '21:30' }, voice: 'off', sample: true, installSeen: true,
  };
}
