import { useCallback, useEffect, useMemo, useState } from 'react';
import { Camera, Check, ChevronRight, MoreHorizontal, Play, RotateCcw, Film } from 'lucide-react';
import type { Slot } from './data';
import { stats, today, to12, type State } from './logic';
import { listPhotos, perWeek, type Photo } from './photos';
import { TickRing } from './Art';
import { Sheet } from './ui';
import Routine from './Routine';
import CameraView from './CameraView';
import Reel from './Reel';
import { ProgressSheet, PackSheet, WeekSheet, MenuSheet, HelpSheet, InstallCard } from './Sheets';
import About from './About';

type SheetKey = null | 'progress' | 'pack' | 'week' | 'menu' | 'help' | 'about';
const SLOT: Record<Slot, string> = { am: 'Morning', pm: 'Evening', day: 'Today' };

export default function Home({ S, update, say, reset }:
  { S: State; update: (s: State | null) => void; say: (m: string) => void; reset: () => void }) {
  const st = useMemo(() => stats(S), [S]);
  const p = st.p;
  const [view, setView] = useState<'home' | 'routine' | 'camera' | 'reel'>('home');
  const [sheet, setSheet] = useState<SheetKey>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const close = useCallback(() => setSheet(null), []);

  const refresh = useCallback(async () => setPhotos(perWeek(await listPhotos(S.sample))), [S.sample]);
  useEffect(() => { refresh(); }, [refresh]);

  const mark = (slot: Slot) => {
    const t = today();
    if (S.sessions.some((s) => s.date === t && s.slot === slot)) return;
    update({ ...S, sessions: [...S.sessions, { date: t, slot }] });
  };
  const unmark = (slot: Slot) => {
    const t = today();
    update({ ...S, sessions: S.sessions.filter((s) => !(s.date === t && s.slot === slot)) });
    say('Undone');
  };

  if (view === 'routine') {
    return <Routine p={p} slot={st.slotNow} voice={S.voice} setVoice={(v) => update({ ...S, voice: v })}
                    onClose={() => setView('home')} onDone={() => mark(st.slotNow)}
                    progress={{ day: st.day, done: st.weekDone, goal: st.weekGoal }} />;
  }
  if (view === 'camera') {
    return (
      <CameraView ghost={photos[0]} week={st.week} p={p} sample={S.sample} answered={S.checks[st.week]}
        onClose={() => setView('home')}
        onDone={async (v) => {
          if (v) update({ ...S, checks: { ...S.checks, [st.week]: v } });
          await refresh();
          setView('home');
          say(`Week ${st.week} saved`);
        }} />
    );
  }
  if (view === 'reel') {
    return <Reel photos={photos} p={p} sample={S.sample} onClose={() => setView('home')} say={say} />;
  }

  const slotDone = st.doneToday.includes(st.slotNow);
  const nextSlot = p.slots.find((s) => !st.doneToday.includes(s));
  const quick = p.stages.length === 1 && !p.stages[0].secs;
  const allDone = !nextSlot;
  const checkDue = !st.checkedThisWeek;
  const lowPack = st.daysLeft <= 7;

  return (
    <div className="home">
      {S.sample && (
        <div className="sample" role="note">
          <span>Sample journey · week {st.week}</span>
          <button className="sample-btn" onClick={reset}>Start my own</button>
        </div>
      )}

      <header className="hero">
        <div className="hero-ring" aria-hidden="true" />
        <div className="hero-top">
          <span>{p.short}</span>
          <button className="icon-btn" aria-label="More" onClick={() => setSheet('menu')}><MoreHorizontal size={20} /></button>
        </div>
        <div className="ring-wrap">
          <TickRing marks={st.ring} size={232} />
          <div className="ring-c" role="img" aria-label={`Day ${st.day} of 90`}>
            <b data-testid="day">{st.day}</b>
            <span>of 90 days · week {st.week}</span>
          </div>
        </div>
        <p className="hero-line" data-testid="phase">
          {st.phase}{/stop right here/.test(st.phase) && <> <em>Don't.</em></>}
        </p>
        <button className="hero-help" onClick={() => setSheet('help')}>Is this normal?</button>
      </header>

      <main className="cards">
        <section className={`card now ${slotDone ? 'done' : ''}`} aria-labelledby="now-h">
          <div className="now-top">
            <div>
              <p className="cap">{allDone ? 'Today' : slotDone ? 'Next' : st.slotNow === 'day' ? 'Today' : SLOT[st.slotNow]}</p>
              <h2 id="now-h" className="now-h">
                {allDone ? 'All done for today' : slotDone ? `${SLOT[nextSlot!]} at ${to12(S.times[nextSlot!])}` : quick ? "Today's gummy" : `${p.routineName} · ${p.routineMins}`}
              </h2>
            </div>
            {p.slots.length === 2 && (
              <div className="slots" aria-label="Today's routines">
                {p.slots.map((s) => <span key={s} className={st.doneToday.includes(s) ? 'on' : ''}>{s === 'am' ? 'AM' : 'PM'}</span>)}
              </div>
            )}
          </div>
          {slotDone ? (
            <div className="now-done">
              <span className="tick-badge"><Check size={16} strokeWidth={3} /></span>
              <span>{allDone ? p.doneLine : `${SLOT[st.slotNow]} done. See you tonight.`}</span>
              <button id="undo" className="link small" onClick={() => unmark(st.slotNow)}><RotateCcw size={14} aria-hidden="true" /> Undo</button>
            </div>
          ) : quick ? (
            <button id="start-routine" className="btn primary" onClick={() => { mark(st.slotNow); say('Logged. Same meal tomorrow.'); }}>
              <Check size={18} aria-hidden="true" /> I took it
            </button>
          ) : (
            <>
              <button id="start-routine" className="btn primary" onClick={() => setView('routine')}>
                <Play size={17} fill="currentColor" aria-hidden="true" /> Start
              </button>
              <button id="mark" className="link center" onClick={() => { mark(st.slotNow); say('Marked as done'); }}>Already did it</button>
            </>
          )}
        </section>

        <div className="tiles">
          <button className="tile" onClick={() => setSheet('week')} data-testid="tile-week">
            <b className="num">{st.weekDone}<span>/{st.weekGoal}</span></b><span>this week</span>
          </button>
          <button className={`tile ${lowPack ? 'warn' : ''}`} onClick={() => setSheet('pack')} data-testid="tile-pack">
            <b className="num">{st.daysLeft <= 0 ? 'Empty' : `${st.daysLeft} days`}</b><span>{p.key === 'gummies' ? 'in the jar' : p.key === 'bodywash' ? 'in the bottle' : 'in the tube'}</span>
          </button>
          <button className={`tile ${st.verdictTone}`} onClick={() => setSheet('progress')} data-testid="tile-progress">
            <b>{st.lastVerdict ? st.lastVerdict[0].toUpperCase() + st.lastVerdict.slice(1) : 'Soon'}</b><span>{p.concern}</span>
          </button>
        </div>

        <button className={`row ${checkDue ? 'due' : ''}`} onClick={() => setView('camera')} id="weekly">
          <span className="row-ic"><Camera size={18} aria-hidden="true" /></span>
          <span className="row-t">
            <b>{checkDue ? `Week ${st.week} photo` : `Week ${st.week} done`}</b>
            <span>{checkDue ? (st.nextSunday === 0 ? 'Today is the day. 20 seconds.' : `Best on Sunday · frame ${photos.length + 1} of your reel`) : 'Retake any time this week'}</span>
          </span>
          <ChevronRight size={18} aria-hidden="true" className="chev" />
        </button>

        {photos.length >= 2 && (
          <button className="row reel-row" onClick={() => setView('reel')} id="open-reel">
            <span className="reel-thumbs" aria-hidden="true">
              {photos.slice(-3).map((ph) => <Thumb key={ph.id} ph={ph} />)}
            </span>
            <span className="row-t"><b>Your reel so far</b><span>{photos.length} weeks in {Math.max(2, Math.round(photos.length * 1.15))} seconds</span></span>
            <Film size={18} aria-hidden="true" className="chev" />
          </button>
        )}

        {!S.installSeen && !S.sample && <InstallCard onDismiss={() => update({ ...S, installSeen: true })} />}

        <p className="fineprint">Concept prototype by Aryan Duggal for the Mosaic Fellowship. Not an official Bodywise product. Steps and milestones come from Be Bodywise product pages.</p>
      </main>

      <Sheet open={sheet === 'progress'} onClose={close} label="Progress" tall>
        <ProgressSheet S={S} st={st} photos={photos} onPhoto={() => { setSheet(null); setView('camera'); }} onReel={() => { setSheet(null); setView('reel'); }} refresh={refresh} />
      </Sheet>
      <Sheet open={sheet === 'pack'} onClose={close} label="Your pack" tall>
        <PackSheet S={S} st={st} update={update} say={say} />
      </Sheet>
      <Sheet open={sheet === 'week'} onClose={close} label="This week">
        <WeekSheet st={st} />
      </Sheet>
      <Sheet open={sheet === 'help'} onClose={close} label="Is this normal?" tall>
        <HelpSheet S={S} st={st} say={say} />
      </Sheet>
      <Sheet open={sheet === 'menu'} onClose={close} label="More">
        <MenuSheet S={S} st={st} update={update} say={say} reset={() => { setSheet(null); reset(); }} openAbout={() => setSheet('about')} />
      </Sheet>
      <Sheet open={sheet === 'about'} onClose={close} label="Behind this concept" tall><About /></Sheet>
    </div>
  );
}

function Thumb({ ph }: { ph: Photo }) {
  const [u, setU] = useState('');
  useEffect(() => { const x = URL.createObjectURL(ph.blob); setU(x); return () => URL.revokeObjectURL(x); }, [ph]);
  return u ? <img src={u} alt="" /> : <i />;
}
