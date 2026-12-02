import { useEffect, useRef, useState } from 'react';
import { Download, Pause, Play, Share2, X } from 'lucide-react';
import type { Product } from './data';
import type { Photo } from './photos';
import { H, W, drawAt, duration, pickMime, prepare, record, release, type ReelFrames } from './reelVideo';
import { useBack } from './ui';

/** The surprise: her weeks, as a smooth time-lapse, made on the phone. */
export default function Reel({ photos, p, sample, onClose, say }:
  { photos: Photo[]; p: Product; sample: boolean; onClose: () => void; say: (m: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frames = useRef<ReelFrames | null>(null);
  const [playing, setPlaying] = useState(true);
  const [busy, setBusy] = useState(false);
  const [video, setVideo] = useState<Blob | null>(null);
  const [ready, setReady] = useState(false);
  const label = `${p.short} · ${photos.length} weeks`;
  useBack(true, onClose);

  useEffect(() => {
    let raf = 0, alive = true;
    prepare(photos).then((f) => {
      if (!alive) { release(f); return; }
      frames.current = f;
      setReady(true);
    });
    return () => { alive = false; cancelAnimationFrame(raf); if (frames.current) release(frames.current); };
  }, [photos]);

  useEffect(() => {
    const f = frames.current, c = canvas.current;
    if (!ready || !f || !c) return;
    const g = c.getContext('2d')!;
    const total = duration(f.imgs.length);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, t0 = performance.now();
    if (reduce || !playing) { drawAt(g, f, reduce ? total - 1 : 0, label, sample); return; }
    const tick = () => {
      const t = (performance.now() - t0) % (total + 800);
      drawAt(g, f, Math.min(t, total - 1), label, sample);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready, playing, label, sample]);

  const ext = () => (video?.type.includes('mp4') ? 'mp4' : 'webm');
  const make = async () => {
    if (!frames.current) return null;
    if (video) return video;
    setBusy(true);
    try {
      const b = await record(frames.current, label, sample);
      setVideo(b);
      return b;
    } catch {
      say('This browser cannot make videos. Screen record the reel instead.');
      return null;
    } finally { setBusy(false); }
  };
  const saveIt = async () => {
    const b = await make();
    if (!b) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = `my-${p.key}-reel.${b.type.includes('mp4') ? 'mp4' : 'webm'}`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    say('Reel saved');
  };
  const shareIt = async () => {
    const b = await make();
    if (!b) return;
    const file = new File([b], `my-reel.${b.type.includes('mp4') ? 'mp4' : 'webm'}`, { type: b.type });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (nav.share && nav.canShare?.({ files: [file] })) {
      try { await nav.share({ files: [file], title: 'My progress' }); } catch { /* cancelled */ }
    } else { saveIt(); }
  };
  const supported = !!pickMime();

  return (
    <div className="reel" role="dialog" aria-modal="true" aria-label="Your reel">
      <div className="reel-top">
        <span>Your reel</span>
        <div className="reel-btns">
          <button className="f-x" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying((x) => !x)}>
            {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
          </button>
          <button className="f-x" aria-label="Close reel" onClick={onClose}><X size={20} /></button>
        </div>
      </div>
      <div className="reel-stage">
        <canvas ref={canvas} width={W} height={H} data-testid="reel-canvas" aria-label={`Time-lapse of ${photos.length} weekly photos`} role="img" onClick={() => setPlaying((x) => !x)} />
      </div>
      <p className="reel-note">{sample ? 'Sample drawings, made for this demo. Your reel uses your own Sunday photos.' : 'Made on this phone. Nobody sees it unless you share it.'}</p>
      <div className="reel-actions">
        <button id="reel-save" className="btn white" onClick={saveIt} disabled={busy || !supported}><Download size={18} aria-hidden="true" /> {busy ? 'Making video' : 'Save video'}</button>
        <button id="reel-share" className="btn outline-light" onClick={shareIt} disabled={busy || !supported}><Share2 size={18} aria-hidden="true" /> Share</button>
      </div>
      {!supported && <p className="reel-note">This browser cannot export video. A screen recording works just as well.</p>}
      <span hidden data-testid="reel-ext">{video ? ext() : ''}</span>
    </div>
  );
}
