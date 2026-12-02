import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import type { Lang, Product, Slot } from './data';
import { ScalpMap, PackArt } from './Art';
import { buzz, useBack } from './ui';
import { canSpeak, hasVoice, hush, speak } from './speech';

export default function Routine({ p, slot: slotIn, voice, setVoice, onClose, onDone, progress }:
  { p: Product; slot: Slot; voice: 'off' | Lang; setVoice: (v: 'off' | Lang) => void; onClose: () => void; onDone: () => void;
    progress: { day: number; done: number; goal: number } }) {
  const [slot] = useState(slotIn);
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(p.stages[0].secs);
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState(false);
  const lock = useRef<{ release: () => Promise<void> } | null>(null);
  const stage = p.stages[i];
  const hi = voice === 'hi';
  useBack(true, () => { hush(); onClose(); });

  // Keep the screen awake while her hands are busy.
  useEffect(() => {
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request('screen').then((l) => { lock.current = l; }).catch(() => {});
    window.scrollTo(0, 0);
    return () => { lock.current?.release().catch(() => {}); hush(); };
  }, []);

  // Speak each step as it starts.
  useEffect(() => {
    if (voice === 'off' || done) return;
    speak(hi ? `${stage.hiTitle}. ${stage.hiSay}` : `${stage.title}. ${stage.say}`, voice);
  }, [i, voice, done, hi, stage]);

  const next = () => {
    if (i + 1 < p.stages.length) {
      setI(i + 1);
      setLeft(p.stages[i + 1].secs);
      setPaused(false);
      buzz(70);
    } else {
      setDone(true);
      onDone();
      buzz([40, 60, 40]);
      if (voice !== 'off') speak(hi ? `हो गया। ${p.hiDone}` : `Done. ${p.doneLine}`, voice);
    }
  };

  useEffect(() => {
    if (done || paused || !stage.secs) return;
    if (left <= 0) { next(); return; }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, paused, done, i]);

  const R = 104, C = 2 * Math.PI * R;
  const frac = stage.secs ? left / stage.secs : 0;
  const mm = Math.floor(left / 60), ss = String(left % 60).padStart(2, '0');
  const cycleVoice = () => {
    const order: ('off' | Lang)[] = ['off', 'en', 'hi'];
    const nv = order[(order.indexOf(voice) + 1) % 3];
    if (nv === 'off') hush();
    setVoice(nv);
  };
  const voiceLabel = voice === 'off' ? 'Voice off' : voice === 'en' ? 'English' : 'हिंदी';

  if (done) {
    return (
      <div className="focus done" role="dialog" aria-modal="true" aria-labelledby="dn-h">
        <div className="burst" aria-hidden="true">{Array.from({ length: 12 }, (_, k) => <i key={k} style={{ transform: `rotate(${k * 30}deg)` }} />)}</div>
        <div className="done-mark"><Check size={46} strokeWidth={3} aria-hidden="true" /></div>
        <h1 id="dn-h" className="f-title">{slot === 'am' ? 'Morning done' : slot === 'pm' ? 'Evening done' : 'Done for today'}</h1>
        <p className="f-say">{hi ? p.hiDone : p.doneLine}</p>
        <div className="done-stats">
          <div><b>{progress.day}</b><span>of 90 days</span></div>
          <div><b>{progress.done}<small>/{progress.goal}</small></b><span>this week</span></div>
        </div>
        <button id="routine-back" className="btn white big" onClick={onClose}>Back home</button>
      </div>
    );
  }

  return (
    <div className="focus" role="dialog" aria-modal="true" aria-labelledby="rt-h">
      <div className="f-top">
        <div className="f-bars" aria-hidden="true">
          {p.stages.map((s, k) => (
            <i key={k}><b style={{ width: k < i ? '100%' : k === i ? `${s.secs ? (1 - frac) * 100 : 0}%` : '0%' }} /></i>
          ))}
        </div>
        <button className="f-x" aria-label="Close routine" onClick={() => { hush(); onClose(); }}><X size={20} /></button>
      </div>
      <p className="f-step">Step {i + 1} of {p.stages.length}</p>

      <div className="f-stage">
        <svg className="f-ring" viewBox="0 0 230 230" aria-hidden="true">
          <circle cx="115" cy="115" r={R} className="fr-bg" />
          {stage.secs > 0 && <circle cx="115" cy="115" r={R} className="fr-fg" strokeDasharray={C} strokeDashoffset={C * (1 - frac)} />}
        </svg>
        <div className="f-art">
          {stage.zone ? <ScalpMap zone={stage.zone} size={190} /> : <PackArt kind={p.key} h={150} level={0.75} count={22} />}
        </div>
      </div>

      {canSpeak() && (
        <button className={`voice ${voice !== 'off' ? 'on' : ''}`} onClick={cycleVoice} aria-label={`Voice coach: ${voiceLabel}. Tap to change.`} id="voice">
          {voice === 'off' ? <VolumeX size={15} aria-hidden="true" /> : <span className="wave" aria-hidden="true"><i /><i /><i /><i /></span>}
          <span>{voiceLabel}</span>
          {stage.secs > 0 && <span className="num dim" role="timer">{mm}:{ss}</span>}
        </button>
      )}
      {!canSpeak() && stage.secs > 0 && <p className="num f-timer" role="timer">{mm}:{ss}</p>}
      {voice === 'hi' && !hasVoice('hi') && <p className="f-note">Your phone has no Hindi voice installed, so the steps show in Hindi text.</p>}

      <h1 id="rt-h" className="f-title">{hi ? stage.hiTitle : stage.title}</h1>
      <p className="f-say" aria-live="polite">{hi ? stage.hiSay : stage.say}</p>

      <div className="f-actions">
        {stage.secs > 0 ? (
          <button className="f-side" onClick={() => setPaused((x) => !x)} aria-label={paused ? 'Resume' : 'Pause'}>
            {paused ? <Play size={18} fill="currentColor" /> : <Pause size={18} fill="currentColor" />}<span>{paused ? 'Resume' : 'Pause'}</span>
          </button>
        ) : <span className="f-side" />}
        <button id="next" className="f-next" onClick={next} aria-label={i + 1 < p.stages.length ? 'Next step' : 'Finish'}>
          {i + 1 < p.stages.length ? <ArrowRight size={26} /> : <Check size={26} strokeWidth={3} />}
        </button>
        <span className="f-side">{voice !== 'off' ? <Volume2 size={18} aria-hidden="true" /> : null}</span>
      </div>
    </div>
  );
}
