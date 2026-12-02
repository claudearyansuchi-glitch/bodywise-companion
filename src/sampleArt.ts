// Drawn stand-ins for parting photos, used only in the sample journey so the reel can be tried.
// They are illustrations, labelled as such in the UI, not real results.
import type { Photo } from './photos';
import { addDays, today } from './logic';

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function drawParting(c: HTMLCanvasElement, week: number, total: number) {
  const g = c.getContext('2d')!;
  const W = c.width, H = c.height;
  const t = (week - 1) / Math.max(1, total - 1); // 0..1
  const bg = g.createRadialGradient(W / 2, H * 0.5, 40, W / 2, H * 0.5, H * 0.75);
  bg.addColorStop(0, '#3a2c24');
  bg.addColorStop(1, '#120d0b');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  // scalp line, narrowing week by week
  const pw = 34 - t * 22;
  const sk = g.createLinearGradient(0, H * 0.1, 0, H * 0.92);
  sk.addColorStop(0, '#e7cfbb');
  sk.addColorStop(1, '#b8937a');
  g.fillStyle = sk;
  g.beginPath();
  g.moveTo(W / 2 - pw * 0.35, H * 0.08);
  g.quadraticCurveTo(W / 2 - pw, H * 0.5, W / 2 - pw * 0.5, H * 0.94);
  g.lineTo(W / 2 + pw * 0.5, H * 0.94);
  g.quadraticCurveTo(W / 2 + pw, H * 0.5, W / 2 + pw * 0.35, H * 0.08);
  g.closePath();
  g.fill();

  // hair strands from the parting outwards
  const r = rng(7 + week);
  const strands = 900 + Math.round(t * 500);
  for (let i = 0; i < strands; i++) {
    const side = r() < 0.5 ? -1 : 1;
    const y = H * (0.04 + r() * 0.95);
    const x0 = W / 2 + side * (pw * (0.2 + r() * 0.6));
    const len = 60 + r() * 220;
    const shade = 18 + Math.floor(r() * 50);
    g.strokeStyle = `rgba(${shade + 30},${shade + 18},${shade + 10},${0.35 + r() * 0.5})`;
    g.lineWidth = 0.8 + r() * 1.6;
    g.beginPath();
    g.moveTo(x0, y);
    g.bezierCurveTo(x0 + side * len * 0.3, y + 10 - r() * 20, x0 + side * len * 0.7, y + 30 * r(), x0 + side * len, y + 40 + r() * 40);
    g.stroke();
  }
  // baby hairs along the parting in later weeks
  const baby = Math.round(t * 140);
  for (let i = 0; i < baby; i++) {
    const y = H * (0.1 + r() * 0.8);
    const side = r() < 0.5 ? -1 : 1;
    g.strokeStyle = `rgba(70,52,40,${0.5 + r() * 0.4})`;
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(W / 2 + side * pw * 0.3, y);
    g.lineTo(W / 2 + side * (pw * 0.3 + 6 + r() * 12), y - 6 + r() * 12);
    g.stroke();
  }
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.8);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.55)');
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
}

export async function makeSamplePhotos(n: number): Promise<Photo[]> {
  const out: Photo[] = [];
  const t = today();
  for (let w = 1; w <= n; w++) {
    const c = document.createElement('canvas');
    c.width = 540; c.height = 720;
    drawParting(c, w, n + 1);
    const blob = await new Promise<Blob>((res) => c.toBlob((b) => res(b ?? new Blob()), 'image/jpeg', 0.85));
    out.push({ id: `sample-${w}`, date: addDays(t, -(n + 1 - w) * 7), week: w, blob, sample: true });
  }
  return out;
}
