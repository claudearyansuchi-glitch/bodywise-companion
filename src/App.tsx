import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Home, ListChecks, CalendarRange, LineChart, HelpCircle, PackageOpen, Check, ChevronDown,
  ExternalLink, Undo2, Camera, Trash2, MessageCircle, AlertCircle, Sparkles, X, Flame, Droplets,
} from 'lucide-react';
import {
  PRODUCTS, PRODUCT_ORDER, RATING_LABELS, FREQ_LABEL, IOS_APP, ANDROID_APP,
  type ProductKey,
} from './data';
import {
  load, save, today, addDays, fmt, stats, phaseMessage, insight, sampleState,
  BUFFER_DAYS, type State, type Adherence,
} from './logic';
import { getPhoto, putPhoto, clearPhotos, deletePhoto, shrink } from './photos';

type Tab = 'home' | 'today' | 'timeline' | 'checkin' | 'help' | 'refill';

const TABS: { k: Tab; label: string; Icon: typeof Home }[] = [
  { k: 'home', label: 'Home', Icon: Home },
  { k: 'today', label: 'Today', Icon: ListChecks },
  { k: 'timeline', label: 'Timeline', Icon: CalendarRange },
  { k: 'checkin', label: 'Check-in', Icon: LineChart },
  { k: 'help', label: 'Normal?', Icon: HelpCircle },
  { k: 'refill', label: 'Refill', Icon: PackageOpen },
];

export default function App() {
  const [S, setS] = useState<State | null>(() => load());
  const [tab, setTab] = useState<Tab>('home');
  const [toast, setToast] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const toastTimer = useRef<number>();

  const say = (m: string) => {
    setToast(m);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2400);
  };
  const update = (next: State | null) => { save(next); setS(next); };
  const reset = () => { update(null); clearPhotos(); setTab('home'); setConfirmReset(false); window.scrollTo(0, 0); };

  useEffect(() => { window.scrollTo(0, 0); }, [tab]);

  return (
    <div className="shell">
      <header className="top">
        <div className="top-in">
          <div className="brand">
            <span className="mark" aria-hidden="true"><Check size={16} strokeWidth={3.2} /></span>
            <div>
              <div className="brand-name">Bodywise Companion</div>
              <div className="brand-sub">Your first 90 days, without guessing</div>
            </div>
          </div>
          {S && !S.sample && (
            <button className="btn quiet small" onClick={() => setConfirmReset(true)}>Change product</button>
          )}
        </div>
      </header>

      {S?.sample && (
        <div className="sample" role="note">
          <span><Sparkles size={16} aria-hidden="true" /> Sample data: week 6 of a hair serum routine</span>
          <button className="btn small dark" onClick={reset}>Start my own</button>
        </div>
      )}

      {confirmReset && (
        <div className="scrim" role="presentation">
          <div className="sheet" role="alertdialog" aria-modal="true" aria-labelledby="cr-t">
            <h2 id="cr-t">Change product?</h2>
            <p>This clears your log, check-ins and photos from this phone, so you can start fresh.</p>
            <div className="row">
              <button className="btn primary" onClick={reset}>Yes, start over</button>
              <button className="btn ghost" onClick={() => setConfirmReset(false)}>Keep my data</button>
            </div>
          </div>
        </div>
      )}

      <main className="main">
        {!S ? (
          <Onboarding onStart={(s) => { update(s); setTab('home'); say('Your 90 days have started'); }}
                      onSample={() => { update(sampleState()); setTab('home'); say('Sample data loaded'); }} />
        ) : (
          <Dashboard S={S} tab={tab} setTab={setTab} update={update} say={say} />
        )}
      </main>

      <footer className="foot">
        Concept prototype by Aryan Duggal for the Mosaic Fellowship. Not an official Bodywise product.
        Product steps and timelines come from Bodywise product pages and customer conversations.
        Your data stays in this browser.
      </footer>

      {S && (
        <nav className="tabbar" aria-label="Sections">
          <div className="tabbar-in" role="tablist">
            {TABS.map(({ k, label, Icon }) => (
              <button key={k} role="tab" aria-selected={tab === k} aria-label={label}
                      className="tabbtn" onClick={() => setTab(k)}>
                <Icon size={20} aria-hidden="true" /><span>{label}</span>
              </button>
            ))}
          </div>
        </nav>
      )}

      <div className={`toast ${toast ? 'on' : ''}`} role="status" aria-live="polite">{toast}</div>
    </div>
  );
}

/* ---------------- Onboarding ---------------- */
function Onboarding({ onStart, onSample }: { onStart: (s: State) => void; onSample: () => void }) {
  const [product, setProduct] = useState<ProductKey | null>(null);
  const [start, setStart] = useState(today());
  const [freq, setFreq] = useState(7);
  const p = product ? PRODUCTS[product] : null;

  const pick = (k: ProductKey) => {
    setProduct(k);
    setFreq(7);
  };
  const go = () => {
    if (!p) return;
    const st = !start || start > today() ? today() : start;
    onStart({ product: p.key, start: st, freq, packDays: p.packDays, packOpened: st, logs: [], checks: [], sample: false });
  };

  return (
    <>
      <section className="card hero-card">
        <span className="tag">Be Bodywise · after you buy</span>
        <h1>You opened the box. Now what?</h1>
        <p className="lead">Results take 1 to 4 months, and the middle is where most people lose faith. Tell us what you are using and this page will keep you company through the wait.</p>
      </section>

      <section className="card">
        <h2 id="pl" className="step-h"><span className="num">1</span> Which product did you buy?</h2>
        <div className="grid2" role="group" aria-labelledby="pl">
          {PRODUCT_ORDER.map((k) => (
            <button key={k} className="opt" aria-pressed={product === k} data-product={k} onClick={() => pick(k)}>
              <span className="tag small">{PRODUCTS[k].label}</span>
              <b>{PRODUCTS[k].name}</b>
              <span className="muted">{PRODUCTS[k].size}</span>
            </button>
          ))}
        </div>

        {p && (
          <>
            <h2 className="step-h"><span className="num">2</span> When did you start?</h2>
            <div className="chiprow" role="group" aria-label="Quick start dates">
              {[[0, 'Today'], [7, '1 week ago'], [14, '2 weeks ago'], [30, '1 month ago']].map(([n, l]) => {
                const v = addDays(today(), -(n as number));
                return <button key={l as string} className="btn ghost small" aria-pressed={start === v} onClick={() => setStart(v)}>{l}</button>;
              })}
            </div>
            <label className="lbl" htmlFor="start">Start date</label>
            <input id="start" type="date" value={start} max={today()} onChange={(e) => setStart(e.target.value)} />

            <h2 id="fl" className="step-h"><span className="num">3</span> How often do you use it?</h2>
            <p className="muted small-t">{p.timeAsk}</p>
            <div className="chiprow" role="group" aria-labelledby="fl">
              {p.freqs.map((f) => (
                <button key={f} className="btn ghost" aria-pressed={freq === f} data-freq={f} onClick={() => setFreq(f)}>{FREQ_LABEL(f)}</button>
              ))}
            </div>
            <button id="go" className="btn primary block" onClick={go}>Start my 90 days</button>
          </>
        )}
      </section>

      <section className="card soft">
        <h2 className="h3">Just looking around?</h2>
        <p className="muted">See the app 5 weeks into a hair serum routine, with sample data.</p>
        <button id="demo" className="btn ghost block" onClick={onSample}><Sparkles size={18} aria-hidden="true" /> Explore with sample data</button>
      </section>
    </>
  );
}

/* ---------------- Dashboard ---------------- */
function Dashboard({ S, tab, setTab, update, say }:
  { S: State; tab: Tab; setTab: (t: Tab) => void; update: (s: State | null) => void; say: (m: string) => void }) {
  const st = useMemo(() => stats(S), [S]);
  const dueSoon = st.daysLeft <= 7;
  const doubtZone = st.week >= 3 && st.week <= 8;

  const toggleToday = () => {
    const t = today();
    const logs = st.loggedToday ? S.logs.filter((x) => x !== t) : [...S.logs, t];
    update({ ...S, logs });
    say(st.loggedToday ? 'Removed today' : 'Logged. Nice and steady.');
  };

  return (
    <div className="stack" key={tab}>
      {tab === 'home' && (
        <>
          <Hero st={st} S={S} doubtZone={doubtZone} dueSoon={dueSoon} />
          <LogCard st={st} toggle={toggleToday} compact />
          {!st.rated && (
            <button className="nudge" onClick={() => setTab('checkin')}>
              <LineChart size={20} aria-hidden="true" />
              <span><b>Week {st.week} check-in</b><br />It takes 10 seconds and makes slow change visible.</span>
            </button>
          )}
          {dueSoon && (
            <button className="nudge warn" onClick={() => setTab('refill')}>
              <PackageOpen size={20} aria-hidden="true" />
              <span><b>{st.daysLeft <= 0 ? 'Your pack may be empty' : `About ${st.daysLeft} days left`}</b><br />Order by {fmt(st.reorder)} so there is no gap.</span>
            </button>
          )}
        </>
      )}
      {tab === 'today' && (
        <>
          <LogCard st={st} toggle={toggleToday} />
          <section className="card">
            <h2 className="h2">How to use it right</h2>
            <ol className="steps">{st.p.steps.map((s) => <li key={s}>{s}</li>)}</ol>
            <div className="callout"><AlertCircle size={18} aria-hidden="true" /><div><b>Common mistake</b><br />{st.p.mistake}</div></div>
          </section>
        </>
      )}
      {tab === 'timeline' && <Timeline st={st} />}
      {tab === 'checkin' && <CheckIn S={S} st={st} update={update} say={say} />}
      {tab === 'help' && <Help st={st} />}
      {tab === 'refill' && <Refill S={S} st={st} update={update} say={say} />}
    </div>
  );
}

function Hero({ st, S, doubtZone, dueSoon }: { st: ReturnType<typeof stats>; S: State; doubtZone: boolean; dueSoon: boolean }) {
  const R = 56, C = 2 * Math.PI * R;
  const target = Math.min(1, st.day / 90);
  const [pct, setPct] = useState(0);
  useEffect(() => { const id = requestAnimationFrame(() => setPct(target)); return () => cancelAnimationFrame(id); }, [target]);
  return (
    <section className="card">
      <div className="hero">
        <div className="ring" role="img" aria-label={`Day ${st.day} of 90`}>
          <svg viewBox="0 0 132 132" aria-hidden="true">
            <circle cx="66" cy="66" r={R} className="ring-bg" />
            <circle cx="66" cy="66" r={R} className="ring-fg" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} />
          </svg>
          <div className="ring-c"><b data-testid="day">{st.day}</b><span>of 90 days</span></div>
        </div>
        <div>
          <span className="tag">{st.p.label}</span>
          <div className="pname">{st.p.name} <span className="muted">· {st.p.size}</span></div>
          <div className="phase">Week {st.week}</div>
          <p className="msg" data-testid="phase">{phaseMessage(st.p, st.week)}</p>
        </div>
      </div>
      {doubtZone && (
        <p className="reassure"><Flame size={16} aria-hidden="true" /> Weeks 3 to 8 are when most people want to quit, because nothing looks different yet. Doubting now is normal. Keep going.</p>
      )}
      <div className="chips" aria-label="Status">
        <span className="chip" data-testid="chip-uses"><Droplets size={14} aria-hidden="true" /> {st.thisWeek} of {S.freq} uses this week</span>
        <span className={`chip ${dueSoon ? 'warn' : ''}`} data-testid="chip-pack">{st.daysLeft <= 0 ? 'Pack likely empty' : `About ${st.daysLeft} days left in pack`}</span>
        {!st.rated && <span className="chip warn" data-testid="chip-checkin">Check-in due</span>}
      </div>
    </section>
  );
}

function LogCard({ st, toggle, compact }: { st: ReturnType<typeof stats>; toggle: () => void; compact?: boolean }) {
  return (
    <section className="card">
      <h2 className="h2">{st.loggedToday ? 'Done for today' : 'Have you used it today?'}</h2>
      {!compact && (
        <div className="stats">
          <div><b data-testid="streak">{st.streak}</b><span>day streak</span></div>
          <div><b data-testid="week-count">{st.thisWeek}</b><span>of {st.goal} this week</span></div>
        </div>
      )}
      <button id={compact ? 'log-home' : 'log'} className={`btn block ${st.loggedToday ? 'ghost' : 'primary'}`} onClick={toggle}>
        {st.loggedToday ? <><Undo2 size={18} aria-hidden="true" /> Undo today</> : <><Check size={18} aria-hidden="true" /> I used it today</>}
      </button>
    </section>
  );
}

function Timeline({ st }: { st: ReturnType<typeof stats> }) {
  return (
    <section className="card">
      <h2 className="h2">What to expect, honestly</h2>
      <p className="muted">You are in week {st.week}. Bodywise asks for about 3 months, so the early weeks are mostly about the habit.</p>
      <div className="tl">
        {st.p.timeline.map((r) => {
          const now = st.week >= r[0] && st.week <= r[1];
          const done = st.week > r[1];
          return (
            <div key={r[0]} className={`tl-row ${now ? 'now' : ''} ${done ? 'done' : ''}`} data-current={now} data-testid="tl-row">
              <div className="tl-w">{done && <Check size={14} aria-label="done" />}{r[0] === r[1] ? `Week ${r[0]}` : `Weeks ${r[0]} to ${r[1]}`}</div>
              <div>{now && <span className="tag small">You are here</span>} <p>{r[2]}</p></div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function CheckIn({ S, st, update, say }: { S: State; st: ReturnType<typeof stats>; update: (s: State) => void; say: (m: string) => void }) {
  const cur = S.checks.find((c) => c.week === st.week);
  const [err, setErr] = useState('');
  const [pop, setPop] = useState(false);
  const upsert = (patch: Partial<{ score: number; adh: Adherence }>) => {
    const checks = S.checks.some((c) => c.week === st.week)
      ? S.checks.map((c) => (c.week === st.week ? { ...c, ...patch } : c))
      : [...S.checks, { week: st.week, score: 0, ...patch }];
    update({ ...S, checks });
  };
  const rate = (n: number) => { setErr(''); upsert({ score: n }); setPop(true); setTimeout(() => setPop(false), 1400); say('Check-in saved'); };
  const adhere = (a: Adherence) => {
    if (!cur?.score) { setErr('Pick a rating first.'); return; }
    setErr(''); upsert({ adh: a });
  };
  const pts = [...S.checks].filter((c) => c.score > 0).sort((a, b) => a.week - b.week);

  return (
    <>
      <section className="card">
        <h2 className="h2">Week {st.week} check-in</h2>
        <p className="muted">Change is slow and easy to miss day to day. A 10 second rating each week makes it visible.</p>
        <div id="sl" className="lbl">Compared with day 1, your {st.p.concern} is:</div>
        <div className="scale" role="group" aria-labelledby="sl">
          {RATING_LABELS.map((l, i) => (
            <button key={l} className="rate" aria-pressed={cur?.score === i + 1} data-score={i + 1} onClick={() => rate(i + 1)}>
              <b>{i + 1}</b><span>{l}</span>
            </button>
          ))}
        </div>
        <div id="al" className="lbl">Did you use it as planned this week?</div>
        <div className="chiprow" role="group" aria-labelledby="al">
          {([['yes', 'Yes'], ['mostly', 'Mostly'], ['no', 'Not really']] as [Adherence, string][]).map(([k, l]) => (
            <button key={k} className="btn ghost" aria-pressed={cur?.adh === k} aria-disabled={!cur?.score} data-adh={k} onClick={() => adhere(k)}>{l}</button>
          ))}
        </div>
        {err && <p className="err" role="alert">{err}</p>}
        {pop && <div className="pop" aria-hidden="true"><Check size={28} strokeWidth={3} /></div>}
        {cur?.score ? <p className="ok"><Check size={16} aria-hidden="true" /> Saved for week {st.week}. See you next week.</p> : null}
      </section>

      <section className="card">
        <h2 className="h2">Your progress</h2>
        {pts.length ? (
          <>
            <Chart pts={pts} />
            <p className="insight" data-testid="insight">{insight(S, st.week)}</p>
            <p className="muted small-t">Hollow dots are weeks you said you did not use it as planned.</p>
          </>
        ) : <p className="muted">Your first check-in starts the chart.</p>}
      </section>

      <Photos sample={S.sample} />
    </>
  );
}

function Chart({ pts }: { pts: { week: number; score: number; adh?: Adherence }[] }) {
  const W = 340, H = 200, px = 30, py = 14, pr = 14, pb = 30;
  const maxW = Math.max(6, pts[pts.length - 1].week);
  const x = (w: number) => px + ((w - 1) / (maxW - 1)) * (W - px - pr);
  const y = (v: number) => py + ((5 - v) / 4) * (H - py - pb);
  const step = maxW > 12 ? 2 : 1;
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Weekly check-in scores, ${pts.length} points`} data-testid="chart">
      {[1, 2, 3, 4, 5].map((v) => (
        <g key={v}>
          <line x1={px} x2={W - pr + 4} y1={y(v)} y2={y(v)} className="grid" />
          <text x={px - 10} y={y(v) + 4} textAnchor="end" className="axis">{v}</text>
        </g>
      ))}
      {Array.from({ length: maxW }, (_, i) => i + 1).filter((w) => (w - 1) % step === 0).map((w) => (
        <text key={w} x={x(w)} y={H - 8} textAnchor="middle" className="axis">W{w}</text>
      ))}
      <polyline fill="none" className="line" points={pts.map((c) => `${x(c.week)},${y(c.score)}`).join(' ')} />
      {pts.map((c) => (
        <circle key={c.week} data-testid="pt" cx={x(c.week)} cy={y(c.score)} r={6} className={c.adh === 'no' ? 'dot hollow' : 'dot'}>
          <title>{`Week ${c.week}: ${c.score} (${RATING_LABELS[c.score - 1]})`}</title>
        </circle>
      ))}
    </svg>
  );
}

function Photos({ sample }: { sample: boolean }) {
  const [urls, setUrls] = useState<{ day1?: string; latest?: string }>({});
  const [msg, setMsg] = useState('');
  const refresh = async () => {
    const out: { day1?: string; latest?: string } = {};
    for (const k of ['day1', 'latest'] as const) {
      const b = await getPhoto(k);
      if (b) out[k] = URL.createObjectURL(b);
    }
    setUrls((old) => { Object.values(old).forEach((u) => u && URL.revokeObjectURL(u)); return out; });
  };
  useEffect(() => { if (!sample) refresh(); /* eslint-disable-next-line */ }, [sample]);
  const onFile = async (k: 'day1' | 'latest', f?: File) => {
    if (!f) return;
    try { await putPhoto(k, await shrink(f)); setMsg(''); await refresh(); }
    catch { setMsg('That file could not be read as a photo. Try another one.'); }
  };
  const remove = async (k: 'day1' | 'latest') => {
    await deletePhoto(k);
    await refresh();
  };
  if (sample) {
    return (
      <section className="card">
        <h2 className="h2">Day 1 vs today</h2>
        <p className="muted">Once you start your own journey you can add a photo on day 1 and compare it later. Photos stay on your phone and are never uploaded.</p>
      </section>
    );
  }
  return (
    <section className="card">
      <h2 className="h2">Day 1 vs today</h2>
      <p className="muted">Same light, same spot. Photos stay on this phone and are never uploaded.</p>
      <div className="grid2 photos">
        {(['day1', 'latest'] as const).map((k) => (
          <div key={k} className="ph">
            <div className="ph-box">
              {urls[k] ? <img src={urls[k]} alt={k === 'day1' ? 'Your day 1 photo' : 'Your latest photo'} /> : <Camera size={26} aria-hidden="true" />}
            </div>
            <div className="ph-cap">{k === 'day1' ? 'Day 1' : 'Today'}</div>
            <label className="btn ghost small filebtn">
              {urls[k] ? 'Replace' : 'Add photo'}
              <input type="file" accept="image/*" data-photo={k} aria-label={k === 'day1' ? 'Add day 1 photo' : 'Add latest photo'}
                     onChange={(e) => { onFile(k, e.target.files?.[0]); e.target.value = ''; }} />
            </label>
            {urls[k] && <button className="btn quiet small" onClick={() => remove(k)} aria-label={`Delete ${k === 'day1' ? 'day 1' : 'latest'} photo`}><Trash2 size={14} aria-hidden="true" /> Delete</button>}
          </div>
        ))}
      </div>
      {msg && <p className="err" role="alert">{msg}</p>}
    </section>
  );
}

function Help({ st }: { st: ReturnType<typeof stats> }) {
  const link = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? IOS_APP : ANDROID_APP;
  return (
    <section className="card">
      <h2 className="h2">Is this normal?</h2>
      <p className="muted">The doubts real customers had, answered before you go searching.</p>
      <div className="acc">
        {st.p.help.map(([q, a]) => (
          <details key={q}>
            <summary><span>{q}</span><ChevronDown size={18} aria-hidden="true" /></summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
      <div className="callout blue">
        <MessageCircle size={18} aria-hidden="true" />
        <div><b>Still unsure?</b><br />Bodywise experts answer questions in the Be Bodywise app.
          <a id="expert" className="btn primary block" href={link} target="_blank" rel="noopener noreferrer">Ask a Bodywise expert <ExternalLink size={16} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}

function Refill({ S, st, update, say }: { S: State; st: ReturnType<typeof stats>; update: (s: State) => void; say: (m: string) => void }) {
  const [v, setV] = useState(String(S.packDays));
  const [err, setErr] = useState('');
  const pct = Math.max(0, Math.round((st.left / S.packDays) * 100));
  const apply = (raw: string) => {
    setV(raw);
    const n = Number(raw);
    if (raw.trim() === '' || !Number.isInteger(n) || n < 5 || n > 200) { setErr('Enter a whole number from 5 to 200.'); return; }
    setErr(''); update({ ...S, packDays: n });
  };
  const newPack = () => { update({ ...S, packOpened: today() }); say('New pack started'); };
  return (
    <section className="card">
      <h2 className="h2">How much is left?</h2>
      <div className="big" data-testid="days-left">{st.daysLeft <= 0 ? 'Empty' : `${st.daysLeft} days`}</div>
      <div className="bar" role="img" aria-label={`${pct}% of the pack left`}><i style={{ width: `${pct}%` }} /></div>
      <p className="muted" data-testid="uses-left">About {st.left} of {S.packDays} uses left · pack opened {fmt(S.packOpened)}</p>
      <p className="msg" data-testid="reorder">
        {st.daysLeft <= 0
          ? 'You may already be out. A gap now can interrupt the progress you have built.'
          : <>Order by <b>{fmt(st.reorder)}</b>. That allows a {BUFFER_DAYS} day delivery buffer, so the next pack arrives before this one runs out.</>}
      </p>
      <div className="row">
        <a id="reorder" className="btn primary" href={st.p.url} target="_blank" rel="noopener noreferrer">Reorder on Bodywise <ExternalLink size={16} aria-hidden="true" /></a>
        <button id="newPack" className="btn ghost" onClick={newPack}>I opened a new pack</button>
      </div>
      <label className="lbl" htmlFor="uses">Uses per pack</label>
      <input id="uses" inputMode="numeric" value={v} onChange={(e) => apply(e.target.value)} aria-invalid={!!err} aria-describedby="uses-h" />
      <p id="uses-h" className={err ? 'err' : 'muted small-t'} role={err ? 'alert' : undefined}>
        {err || 'An estimate for your pack and routine. Change it if yours runs out sooner or later. The tube is opaque, so this is our best guess.'}
      </p>
    </section>
  );
}
