import { PRODUCTS } from './data';
import { addDays, today, type State } from './logic';

const pad = (n: number) => String(n).padStart(2, '0');
const stamp = (date: string, time: string) => `${date.replace(/-/g, '')}T${time.replace(':', '')}00`;
const esc = (s: string) => s.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');
const utcNow = () => {
  const d = new Date();
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
};

/** Builds a calendar file the phone's own calendar can import: routine, weekly photo and reorder reminders. */
export function buildIcs(S: State, link: string, reorder: string): string {
  const p = PRODUCTS[S.product];
  const t = today();
  const ev: string[] = [];
  let n = 0;
  const add = (date: string, time: string, title: string, body: string, rule?: string, mins = 10) => {
    const [h, m] = time.split(':').map(Number);
    const endM = h * 60 + m + mins;
    const end = `${pad(Math.floor(endM / 60) % 24)}:${pad(endM % 60)}`;
    ev.push([
      'BEGIN:VEVENT',
      `UID:bw-${S.product}-${t}-${n++}@bodywise-companion`,
      `DTSTAMP:${utcNow()}`,
      `DTSTART:${stamp(date, time)}`,
      `DTEND:${stamp(date, end)}`,
      ...(rule ? [`RRULE:${rule}`] : []),
      `SUMMARY:${esc(title)}`,
      `DESCRIPTION:${esc(`${body}\n${link}`)}`,
      `URL:${link}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'TRIGGER:PT0M', 'END:VALARM',
      'END:VEVENT',
    ].join('\r\n'));
  };
  const remaining = Math.max(7, 7 * 13 - Math.max(0, Math.round((Date.parse(t) - Date.parse(S.start)) / 864e5)));
  for (const slot of p.slots) {
    const time = S.times[slot] ?? p.reminder[slot] ?? '08:00';
    const when = slot === 'am' ? 'Morning: ' : slot === 'pm' ? 'Evening: ' : '';
    add(t, time, `${when}${p.reminder.label}`, `Open your companion for the guided routine.`, `FREQ=DAILY;COUNT=${remaining}`);
  }
  const sun = addDays(t, ((7 - new Date().getDay()) % 7) || 7);
  add(sun, '10:00', 'Weekly photo, 20 seconds', p.photoHint, 'FREQ=WEEKLY;COUNT=12', 5);
  add(reorder, '11:00', `Reorder ${p.short}`, 'Order today so the next pack arrives before this one runs out.', undefined, 5);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bodywise Companion//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...ev, 'END:VCALENDAR', ''].join('\r\n');
}

export function downloadIcs(text: string, name: string) {
  const blob = new Blob([text], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
