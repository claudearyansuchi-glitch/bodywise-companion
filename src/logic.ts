import { PRODUCTS, type Product, type ProductKey } from './data';

const DAY = 864e5;
export const KEY = 'bw-companion-v2';
export const BUFFER_DAYS = 4;

export type Adherence = 'yes' | 'mostly' | 'no';
export interface Check { week: number; score: number; adh?: Adherence }
export interface State {
  product: ProductKey;
  start: string;
  freq: number; // days per week
  packDays: number; // days of use in one pack (estimate)
  packOpened: string;
  logs: string[];
  checks: Check[];
  sample: boolean;
}

export const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
export const today = () => iso(new Date());
export const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const daysBetween = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / DAY);
export const addDays = (s: string, n: number) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const fmt = (s: string) => parse(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

/* storage with in-memory fallback */
let mem: State | null = null;
export const load = (): State | null => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as State;
  } catch { /* ignore */ }
  return mem;
};
export const save = (s: State | null) => {
  mem = s;
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch { /* ignore */ }
};

export interface Stats {
  p: Product;
  day: number;
  week: number;
  used: number;
  left: number;
  daysLeft: number;
  reorder: string;
  thisWeek: number;
  goal: number;
  rated: boolean;
  loggedToday: boolean;
  streak: number;
}

export function stats(S: State): Stats {
  const p = PRODUCTS[S.product];
  const t = today();
  const day = Math.max(1, daysBetween(S.start, t) + 1);
  const week = Math.ceil(day / 7);
  const perDay = S.freq / 7;
  const sinceOpen = S.logs.filter((x) => x >= S.packOpened && x <= t).length;
  const elapsed = Math.max(0, daysBetween(S.packOpened, t));
  const est = Math.round(elapsed * perDay);
  const used = Math.min(S.packDays, Math.max(sinceOpen, est));
  const left = S.packDays - used;
  const daysLeft = Math.max(0, Math.floor(left / perDay));
  const reorder = addDays(t, Math.max(0, daysLeft - BUFFER_DAYS));
  const thisWeek = S.logs.filter((x) => daysBetween(x, t) >= 0 && daysBetween(x, t) < 7).length;
  const set = new Set(S.logs);
  let streak = 0;
  let cur = set.has(t) ? t : addDays(t, -1);
  while (set.has(cur)) { streak++; cur = addDays(cur, -1); }
  return {
    p, day, week, used, left, daysLeft, reorder, thisWeek,
    goal: S.freq,
    rated: S.checks.some((c) => c.week === week && c.score > 0),
    loggedToday: set.has(t),
    streak,
  };
}

export function phaseMessage(p: Product, week: number) {
  const row = p.timeline.find((r) => week >= r[0] && week <= r[1]) ?? p.timeline[p.timeline.length - 1];
  return row[2];
}

export function insight(S: State, week: number): string {
  const cs = [...S.checks].sort((a, b) => a.week - b.week);
  if (!cs.length) return '';
  const first = cs[0], last = cs[cs.length - 1];
  const missed = cs.filter((c) => c.adh === 'no').length;
  if (cs.length > 1 && last.score > first.score)
    return `Rising. You went from ${first.score} to ${last.score} since week ${first.week}. That is real change, even if the mirror does not show it yet.`;
  if (cs.length === 1 && week <= 2) return 'First point on your chart. One week is too early to read anything. Come back next week.';
  if (missed >= 2) return 'Flat so far, and a couple of weeks were missed. Steady use is the biggest thing in your control right now.';
  if (week <= 8) return 'Flat for now, and that is normal before week 8. Keep going. The line often moves in month 2 or 3.';
  return 'Still flat after 2 months of steady use. This is a good moment to ask a Bodywise expert. There may be a better match for you.';
}

export function sampleState(): State {
  const t = today();
  const start = addDays(t, -36);
  const logs: string[] = [];
  for (let i = 36; i >= 0; i--) {
    if (i === 0) continue; // today is for the reviewer to tap
    if (i % 7 === 2) continue;
    if (i > 14 && i < 19) continue;
    logs.push(addDays(t, -i));
  }
  return {
    product: 'serum', start, freq: 7, packDays: 30, packOpened: addDays(t, -19), logs, sample: true,
    checks: [
      { week: 1, score: 2, adh: 'yes' }, { week: 2, score: 2, adh: 'yes' }, { week: 3, score: 2, adh: 'mostly' },
      { week: 4, score: 3, adh: 'no' }, { week: 5, score: 3, adh: 'yes' },
    ],
  };
}
