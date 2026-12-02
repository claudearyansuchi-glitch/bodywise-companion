import { useEffect, useRef, useState } from 'react';
import { ImagePlus, RefreshCcw, X } from 'lucide-react';
import type { Product } from './data';
import type { Verdict } from './logic';
import { today } from './logic';
import { addPhoto, shrink, type Photo } from './photos';
import { buzz, useBack } from './ui';

/** Weekly check: camera with week 1 shown faintly on top, then one tap. Falls back to the gallery. */
export default function CameraView({ ghost, week, p, sample, answered, onClose, onDone }:
  { ghost?: Photo; week: number; p: Product; sample: boolean; answered?: Verdict; onClose: () => void; onDone: (v?: Verdict) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const [live, setLive] = useState(false);
  const [err, setErr] = useState('');
  const [shot, setShot] = useState<Blob | null>(null);
  const [opacity, setOpacity] = useState(0.4);
  const [ghostUrl, setGhostUrl] = useState('');
  const [shotUrl, setShotUrl] = useState('');
  const [v, setV] = useState<Verdict | undefined>(answered);
  const [saving, setSaving] = useState(false);
  useBack(true, onClose);

  useEffect(() => {
    if (!ghost) return;
    const u = URL.createObjectURL(ghost.blob);
    setGhostUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [ghost]);
  useEffect(() => {
    if (!shot) { setShotUrl(''); return; }
    const u = URL.createObjectURL(shot);
    setShotUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [shot]);

  useEffect(() => {
    let off = false;
    const start = async () => {
      setLive(false);
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('none');
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 1706 } }, audio: false });
        if (off) { s.getTracks().forEach((t) => t.stop()); return; }
        stream.current = s;
        if (video.current) { video.current.srcObject = s; await video.current.play().catch(() => {}); }
        setLive(true); setErr('');
      } catch {
        setErr('Camera is not available here. Choose a photo from your gallery instead.');
      }
    };
    if (!shot) start();
    return () => { off = true; stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; };
  }, [facing, shot]);

  const capture = () => {
    const el = video.current;
    if (!el || !el.videoWidth) return;
    const c = document.createElement('canvas');
    c.width = el.videoWidth; c.height = el.videoHeight;
    const g = c.getContext('2d')!;
    if (facing === 'user') { g.translate(c.width, 0); g.scale(-1, 1); }
    g.drawImage(el, 0, 0);
    buzz(30);
    c.toBlob((b) => b && setShot(b), 'image/jpeg', 0.9);
  };

  const save = async () => {
    setSaving(true);
    try {
      if (shot) {
        const small = await shrink(shot);
        await addPhoto({ id: `${Date.now()}`, date: today(), week, blob: small }, sample);
      }
      onDone(v);
    } catch {
      setErr('That file could not be read as a photo. Try another one.');
      setShot(null);
      setSaving(false);
    }
  };

  const ready = !!v;
  return (
    <div className="cam" role="dialog" aria-modal="true" aria-label={`Week ${week} check`}>
      <div className="cam-top">
        <span>Week {week}</span>
        <button className="f-x" aria-label="Close" onClick={onClose}><X size={20} /></button>
      </div>

      <div className="cam-stage">
        {shot ? (
          <img src={shotUrl} alt="Your photo" className="cam-media" />
        ) : (
          <>
            <video ref={video} className={`cam-media ${facing === 'user' ? 'mirror' : ''}`} playsInline muted aria-label="Camera preview" />
            {ghostUrl && live && <img src={ghostUrl} alt="" className="cam-ghost" style={{ opacity }} aria-hidden="true" />}
            {!live && <div className="cam-msg">{err || 'Starting camera'}</div>}
            <span className="cam-pill">{ghostUrl ? `Line up with week ${ghost?.week}` : p.photoHint}</span>
          </>
        )}
        {!shot && (
          <div className="cam-ctl">
            <label className="cam-round file" aria-label="Choose from gallery">
              <ImagePlus size={20} aria-hidden="true" />
              <input id="cam-file" type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) setShot(f); e.target.value = ''; }} />
            </label>
            <button id="shutter" className="shutter" aria-label="Take photo" disabled={!live} onClick={capture}><span /></button>
            <button className="cam-round" aria-label="Switch camera" onClick={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))}><RefreshCcw size={20} /></button>
          </div>
        )}
        {shot && <button className="cam-retake" onClick={() => setShot(null)}>Retake</button>}
      </div>
      {ghostUrl && live && !shot && (
        <label className="cam-slider">Overlay
          <input type="range" min="0" max="0.8" step="0.05" value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} />
        </label>
      )}

      <div className="cam-q">
        <p className="cam-qh" id="feel">{p.feelQ}</p>
        <p className="cam-qs">{p.feelHint}</p>
        <div className="feel" role="group" aria-labelledby="feel">
          {(['less', 'same', 'more'] as Verdict[]).map((x) => (
            <button key={x} aria-pressed={v === x} data-verdict={x} onClick={() => { setV(x); buzz(15); }}>{x[0].toUpperCase() + x.slice(1)}</button>
          ))}
        </div>
        <button id="save-week" className="btn primary" disabled={!ready || saving} onClick={save}>
          {!ready ? 'Pick one to save' : shot ? `Save week ${week}` : 'Save without a photo'}
        </button>
      </div>
    </div>
  );
}
