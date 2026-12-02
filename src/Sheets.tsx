import { useEffect, useState } from 'react';
import { ArrowUpRight, CalendarPlus, Camera, ChevronDown, Copy, Film, Share, Smartphone, Trash2, X } from 'lucide-react';
import { ANDROID_APP, IOS_APP } from './data';
import { BUFFER_DAYS, addDays, fmt, fmtDay, parse, summary, today, verdict, type State, type Stats, type Verdict } from './logic';
import { deletePhoto, type Photo } from './photos';
import { buildIcs, downloadIcs } from './ics';
import { PackArt } from './Art';
import { isIOS } from './ui';

const appLink = () => (isIOS() ? IOS_APP : ANDROID_APP);

/* ---------- progress ---------- */
export function ProgressSheet({ S, st, photos, onPhoto, onReel, refresh }:
  { S: State; st: Stats; photos: Photo[]; onPhoto: () => void; onReel: () => void; refresh: () => void }) {
  const v = verdict(S, st.week, st.p);
  const weeks = Array.from({ length: Math.max(st.week, 1) }, (_, i) => i + 1);
  return (
    <div>
      <p className={`kicker tone-${v.tone}`}>Week {st.week}</p>
      <h2 className="sh" data-testid="verdict">{v.title}</h2>
      <p className="lead" data-testid="insight">{v.line}</p>

      <ol className="vrow" aria-label="Your weekly answers">
        {weeks.map((w) => (
          <li key={w} className={`v ${S.checks[w] ?? 'none'}`} data-testid="vd" title={`Week ${w}: ${S.checks[w] ?? 'no answer'}`}>
            <i />
            <span>{w}</span>
          </li>
        ))}
      </ol>
      <div className="legend"><span><i className="l less" />Less</span><span><i className="l same" />Same</span><span><i className="l more" />More</span></div>

      {photos.length >= 2 ? (
        <Compare a={photos[0]} b={photos[photos.length - 1]} />
      ) : photos.length === 1 ? (
        <p className="note">One photo so far. Next week's will line up against it, and the comparison appears here.</p>
      ) : (
        <p className="note">Take your first photo to start the comparison and your reel.</p>
      )}
      {S.sample && photos.length > 0 && <p className="fineprint">Sample photos are drawings, made for this demo. They are not real results.</p>}

      <div className="two">
        <button className="btn ghost" onClick={onPhoto}><Camera size={18} aria-hidden="true" /> {st.checkedThisWeek ? 'Retake' : 'Take'} week {st.week}</button>
        <button className="btn ghost" onClick={onReel} disabled={photos.length < 2} id="reel-from-progress"><Film size={18} aria-hidden="true" /> Play reel</button>
      </div>

      {photos.length > 0 && (
        <details className="manage">
          <summary>Photos on this phone ({photos.length}) <ChevronDown size={16} aria-hidden="true" /></summary>
          <ul>
            {photos.map((ph) => (
              <li key={ph.id}>Week {ph.week} · {fmt(ph.date)}
                <button className="icon-btn" aria-label={`Delete week ${ph.week} photo`} onClick={async () => { await deletePhoto(ph.id, S.sample); refresh(); }}><Trash2 size={16} /></button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function Compare({ a, b }: { a: Photo; b: Photo }) {
  const [x, setX] = useState(50);
  const [ua, setUa] = useState('');
  const [ub, setUb] = useState('');
  useEffect(() => {
    const u1 = URL.createObjectURL(a.blob), u2 = URL.createObjectURL(b.blob);
    setUa(u1); setUb(u2);
    return () => { URL.revokeObjectURL(u1); URL.revokeObjectURL(u2); };
  }, [a, b]);
  return (
    <div className="compare" data-testid="compare">
      {ub && <img src={ub} alt={`Week ${b.week}`} />}
      <div className="cmp-a" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}>{ua && <img src={ua} alt={`Week ${a.week}`} />}</div>
      <div className="cmp-bar" style={{ left: `${x}%` }} aria-hidden="true"><span /></div>
      <span className="cmp-tag l">Week {a.week}</span>
      <span className="cmp-tag r">Week {b.week}</span>
      <input type="range" min="0" max="100" value={x} onChange={(e) => setX(Number(e.target.value))} aria-label={`Drag to compare week ${a.week} with week ${b.week}`} />
    </div>
  );
}

/* ---------- pack ---------- */
export function PackSheet({ S, st, update, say }: { S: State; st: Stats; update: (s: State) => void; say: (m: string) => void }) {
  const [edit, setEdit] = useState(false);
  const [v, setV] = useState(String(S.packDays));
  const [err, setErr] = useState('');
  const low = st.daysLeft <= 7;
  const apply = () => {
    const n = Number(v);
    if (v.trim() === '' || !Number.isInteger(n) || n < 5 || n > 200) { setErr('Enter a whole number of days from 5 to 200.'); return; }
    setErr(''); setEdit(false); update({ ...S, packDays: n }); say('Estimate updated');
  };
  const copy = async () => {
    const text = summary(S, st);
    try { await navigator.clipboard.writeText(text); say('Copied. Paste it in the Bodywise app chat.'); } catch { say('Copy not allowed here. Select the text instead.'); }
    window.open(appLink(), '_blank', 'noopener');
  };
  return (
    <div>
      <div className="pack-hero">
        <div className="pack-art"><PackArt kind={S.product} level={st.fraction} h={150} count={st.daysLeft} /></div>
        <div>
          <p className="kicker">{st.p.short} · {st.p.size}</p>
          <div className={`big ${low ? 'low' : ''}`} data-testid="days-left">{st.daysLeft <= 0 ? 'Empty' : `${st.daysLeft} days`}</div>
          <p className="lead small" data-testid="reorder">
            {st.daysLeft <= 0 ? 'You may already be out. A gap now can cost you weeks.' : <>Order by <b>{fmtDay(st.reorder)}</b>. That allows {BUFFER_DAYS} days for delivery.</>}
          </p>
        </div>
      </div>
      <a id="reorder" className="btn primary" href={st.p.url} target="_blank" rel="noopener noreferrer">Reorder on bebodywise.com <ArrowUpRight size={18} aria-hidden="true" /></a>
      <div className="inline-links">
        <button id="newPack" className="link" onClick={() => { update({ ...S, packOpened: today() }); say('New pack started'); }}>I opened a new pack</button>
        <button className="link" aria-expanded={edit} onClick={() => setEdit((e) => !e)}>A pack lasts me {S.packDays} days</button>
      </div>
      {edit && (
        <div className="field">
          <label htmlFor="uses">Days one pack lasts you</label>
          <div className="field-row">
            <input id="uses" inputMode="numeric" value={v} onChange={(e) => setV(e.target.value)} aria-invalid={!!err} aria-describedby="uses-h" />
            <button id="uses-save" className="btn primary sm" onClick={apply}>Save</button>
          </div>
          <p id="uses-h" className={err ? 'err' : 'fineprint'} role={err ? 'alert' : undefined}>{err || 'The pack is opaque, so this is an estimate. Adjust it if yours runs out sooner or later.'}</p>
        </div>
      )}

      <div className="divider" />
      <h3 className="sh3">Still unsure? Ask an expert.</h3>
      <p className="lead small">Your weeks, ready to paste into the Be Bodywise app, so the expert starts with context.</p>
      <pre className="summary" data-testid="summary">{summary(S, st)}</pre>
      <button id="expert-copy" className="btn ghost" onClick={copy}><Copy size={17} aria-hidden="true" /> Copy and open Bodywise</button>
    </div>
  );
}

/* ---------- week ---------- */
export function WeekSheet({ st }: { st: Stats }) {
  const of = st.p.slots.length;
  const days = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
  const marks = st.ring;
  const startIdx = st.day - 7;
  return (
    <div>
      <p className="kicker">Last 7 days</p>
      <h2 className="sh"><span className="num">{st.weekDone}</span> of {st.weekGoal}</h2>
      <p className="lead">{Math.round(st.adherence * 100)}% of days since you started. Missed one? Carry on. Weeks matter more than any single day.</p>
      <div className="bars">
        {days.map((d, i) => {
          const m = marks[startIdx + i];
          const h = m === 'full' ? 100 : m === 'part' ? 50 : 8;
          return (
            <div key={d} className={`bar ${d === today() ? 'today' : ''}`} aria-label={`${fmtDay(d)}: ${m ?? 'before start'}`}>
              <div className="bar-t"><i style={{ height: `${m === undefined ? 0 : h}%` }} className={m ?? 'none'} /></div>
              <span>{parse(d).toLocaleDateString('en-IN', { weekday: 'narrow' })}</span>
            </div>
          );
        })}
      </div>
      {of === 2 && <p className="fineprint">A full bar is morning and evening. Half is one of the two.</p>}
      <h3 className="sh3">The road</h3>
      <ul className="road">
        {st.p.milestones.map((m) => {
          const next = st.p.milestones.find((x) => x.week >= st.week) === m;
          return (
            <li key={m.week} className={st.week > m.week ? 'past' : next ? 'near' : ''} data-testid="milestone">
              <span>Month {Math.round(m.week / 4)}{next && <em className="soon">Coming up</em>}</span><b>{m.text}</b>
            </li>
          );
        })}
      </ul>
      <p className="fineprint">Milestones as listed on the Be Bodywise product page. Everyone moves at their own pace.</p>
    </div>
  );
}

/* ---------- help ---------- */
export function HelpSheet({ st }: { S: State; st: Stats; say: (m: string) => void }) {
  const list = st.p.doubts.filter((d) => st.week >= d.from && st.week <= d.to);
  return (
    <div>
      <p className="kicker">Week {st.week}</p>
      <h2 className="sh">Is this normal?</h2>
      <p className="lead">What people ask at this point, answered before you go searching.</p>
      <div className="acc">
        {list.map((d) => (
          <details key={d.q}>
            <summary><span>{d.q}</span><ChevronDown size={18} aria-hidden="true" /></summary>
            <p>{d.a}</p>
          </details>
        ))}
      </div>
      <a id="expert" className="btn ghost" href={appLink()} target="_blank" rel="noopener noreferrer">Ask a Bodywise expert <ArrowUpRight size={18} aria-hidden="true" /></a>
    </div>
  );
}

/* ---------- menu ---------- */
export function MenuSheet({ S, st, update, say, reset, openAbout }:
  { S: State; st: Stats; update: (s: State) => void; say: (m: string) => void; reset: () => void; openAbout: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const p = st.p;
  const ics = () => {
    const link = `${location.origin}${location.pathname}?pack=${p.key}`;
    downloadIcs(buildIcs(S, link, st.reorder), `bodywise-${p.key}-reminders.ics`);
    say('Open the file to add it to your calendar');
  };
  return (
    <div>
      <h2 className="sh">Reminders</h2>
      <p className="lead small">Put the routine in the calendar you already use. Your phone does the reminding.</p>
      <div className="times">
        {p.slots.map((s) => (
          <label key={s} className="time">
            <span>{s === 'am' ? 'Morning' : s === 'pm' ? 'Evening' : 'Every day at'}</span>
            <input id={`t-${s}`} type="time" value={S.times[s] ?? ''} onChange={(e) => update({ ...S, times: { ...S.times, [s]: e.target.value || p.reminder[s] } })} />
          </label>
        ))}
      </div>
      <p className="fineprint">Adds the daily routine until month 3, a weekly photo on Sundays, and a reorder reminder on {fmt(st.reorder)}.</p>
      <button id="ics" className="btn primary" onClick={ics}><CalendarPlus size={18} aria-hidden="true" /> Add to my calendar</button>

      <div className="divider" />
      <h3 className="sh3">Voice coach</h3>
      <div className="seg" role="group" aria-label="Voice coach">
        {(['off', 'en', 'hi'] as const).map((v) => (
          <button key={v} aria-pressed={S.voice === v} onClick={() => update({ ...S, voice: v })}>{v === 'off' ? 'Off' : v === 'en' ? 'English' : 'हिंदी'}</button>
        ))}
      </div>

      <div className="divider" />
      <div className="menu-links">
        <button className="link" onClick={openAbout}>Behind this concept</button>
        {!confirm ? (
          <button className="link danger" onClick={() => setConfirm(true)}>{S.sample ? 'Leave the sample' : 'Change product'}</button>
        ) : (
          <div className="confirm" role="alert">
            <p>{S.sample ? 'Leave the sample journey?' : 'This clears your log and photos from this phone.'}</p>
            <div className="two">
              <button className="btn primary sm" onClick={reset}>{S.sample ? 'Leave' : 'Yes, start over'}</button>
              <button className="btn ghost sm" onClick={() => setConfirm(false)}>Cancel</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- install ---------- */
type BIP = Event & { prompt: () => Promise<void> };
export function InstallCard({ onDismiss }: { onDismiss: () => void }) {
  const [evt, setEvt] = useState<BIP | null>(null);
  useEffect(() => {
    const h = (e: Event) => { e.preventDefault(); setEvt(e as BIP); };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);
  const standalone = typeof matchMedia !== 'undefined' && matchMedia('(display-mode: standalone)').matches;
  if (standalone) return null;
  return (
    <section className="card install">
      <button className="icon-btn x" aria-label="Dismiss" onClick={onDismiss}><X size={16} /></button>
      <span className="row-ic"><Smartphone size={18} aria-hidden="true" /></span>
      <div>
        <b>Keep it one tap away</b>
        {evt ? (
          <p>Add it to your home screen. It opens like an app, no store needed.</p>
        ) : isIOS() ? (
          <p>Tap <Share size={13} aria-label="Share" style={{ verticalAlign: '-2px' }} /> then "Add to Home Screen". It opens like an app.</p>
        ) : (
          <p>Use your browser menu, then "Add to Home screen". It opens like an app.</p>
        )}
        {evt && <button className="btn primary sm" onClick={async () => { await evt.prompt(); onDismiss(); }}>Add to home screen</button>}
      </div>
    </section>
  );
}

export type { Verdict };
