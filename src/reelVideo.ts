// Builds the time-lapse video entirely on the phone: canvas + MediaRecorder. Nothing is uploaded.
import { loadImage, type Photo } from './photos';

export const W = 720, H = 1280;
const HOLD = 700, FADE = 450; // ms per photo

export interface ReelFrames { imgs: HTMLImageElement[]; weeks: number[]; urls: string[] }

export async function prepare(photos: Photo[]): Promise<ReelFrames> {
  const urls = photos.map((p) => URL.createObjectURL(p.blob));
  const imgs = await Promise.all(urls.map(loadImage));
  return { imgs, weeks: photos.map((p) => p.week), urls };
}
export const release = (f: ReelFrames) => f.urls.forEach((u) => URL.revokeObjectURL(u));
export const duration = (n: number) => Math.max(1, n) * (HOLD + FADE) + 600;

function cover(g: CanvasRenderingContext2D, img: HTMLImageElement, alpha: number) {
  const k = Math.max(W / img.width, H / img.height);
  const w = img.width * k, h = img.height * k;
  g.globalAlpha = alpha;
  g.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  g.globalAlpha = 1;
}

/** Draws the reel at time t (ms). */
export function drawAt(g: CanvasRenderingContext2D, f: ReelFrames, t: number, label: string, sample: boolean) {
  const n = f.imgs.length;
  const per = HOLD + FADE;
  const i = Math.min(n - 1, Math.floor(t / per));
  const local = t - i * per;
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);
  cover(g, f.imgs[i], 1);
  if (i < n - 1 && local > HOLD) cover(g, f.imgs[i + 1], (local - HOLD) / FADE);
  const wk = i < n - 1 && local > HOLD + FADE / 2 ? f.weeks[i + 1] : f.weeks[i];

  const grad = g.createLinearGradient(0, H * 0.62, 0, H);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,.75)');
  g.fillStyle = grad;
  g.fillRect(0, H * 0.62, W, H * 0.38);

  g.fillStyle = '#fff';
  g.font = '600 150px Geist, Inter, system-ui, sans-serif';
  g.textBaseline = 'alphabetic';
  g.fillText(`W${wk}`, 56, H - 170);
  g.font = '500 34px Geist, Inter, system-ui, sans-serif';
  g.fillStyle = 'rgba(255,255,255,.8)';
  g.fillText(label, 60, H - 116);

  // progress ticks
  const gap = 8, bw = (W - 112 - gap * (n - 1)) / n;
  for (let k = 0; k < n; k++) {
    g.fillStyle = k <= i ? '#fff' : 'rgba(255,255,255,.3)';
    g.fillRect(56 + k * (bw + gap), H - 74, bw, 6);
  }
  g.font = '500 26px Geist, Inter, system-ui, sans-serif';
  g.fillStyle = 'rgba(255,255,255,.7)';
  g.fillText(sample ? 'Sample illustration · Bodywise Companion' : 'Made with Bodywise Companion', 56, 84);
}

export function pickMime(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  for (const m of ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']) {
    try { if (MediaRecorder.isTypeSupported(m)) return m; } catch { /* keep looking */ }
  }
  return '';
}

export async function record(f: ReelFrames, label: string, sample: boolean): Promise<Blob> {
  const mime = pickMime();
  if (!mime) throw new Error('unsupported');
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  drawAt(g, f, 0, label, sample);
  const stream = (c as HTMLCanvasElement & { captureStream: (fps: number) => MediaStream }).captureStream(30);
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4_000_000 });
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const done = new Promise<Blob>((res) => { rec.onstop = () => res(new Blob(chunks, { type: mime.split(';')[0] })); });
  rec.start(200);
  const total = duration(f.imgs.length);
  const t0 = performance.now();
  await new Promise<void>((res) => {
    const tick = () => {
      const t = performance.now() - t0;
      drawAt(g, f, Math.min(t, total - 1), label, sample);
      if (t < total) requestAnimationFrame(tick); else res();
    };
    requestAnimationFrame(tick);
  });
  rec.stop();
  stream.getTracks().forEach((tr) => tr.stop());
  return done;
}
