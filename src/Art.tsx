import { useId } from 'react';
import type { ProductKey, Zone } from './data';
import type { DayMark } from './logic';

/** The pack, drawn see-through. `level` 0..1 is how much is left. */
export function PackArt({ kind, level = 1, h = 120, count }: { kind: ProductKey; level?: number; h?: number; count?: number }) {
  const id = useId().replace(/:/g, '');
  const lv = Math.max(0, Math.min(1, level));
  const w = (h * 92) / 210;

  if (kind === 'gummies') {
    const n = Math.max(0, Math.min(30, count ?? Math.round(lv * 30)));
    return (
      <svg width={(h * 120) / 210} height={h} viewBox="0 0 120 210" role="img" aria-label={`${n} gummies left`} className="art">
        <rect x="22" y="14" width="76" height="26" rx="8" className="a-cap" />
        <rect x="10" y="42" width="100" height="160" rx="24" className="a-body" />
        {Array.from({ length: 30 }, (_, i) => {
          const row = Math.floor(i / 5), col = i % 5;
          return <ellipse key={i} cx={26 + col * 17 + (row % 2 ? 4 : 0)} cy={182 - row * 22} rx="7.5" ry="7" className={i < n ? 'a-gummy' : 'a-gummy off'} />;
        })}
        <rect x="10" y="42" width="100" height="160" rx="24" className="a-line" />
      </svg>
    );
  }

  const shapes = {
    serum: { body: 'M14 58h64v130a18 18 0 0 1-18 18H32a18 18 0 0 1-18-18z', top: 58, cap: <><rect x="22" y="2" width="48" height="52" rx="14" className="a-cap" /><circle cx="46" cy="58" r="13" className="a-ball" /></> },
    underarm: { body: 'M8 74h76v112a20 20 0 0 1-20 20H28a20 20 0 0 1-20-20z', top: 74, cap: <><rect x="14" y="10" width="64" height="60" rx="22" className="a-cap" /><circle cx="46" cy="74" r="16" className="a-ball" /></> },
    bodywash: { body: 'M6 70q0-12 12-12h56q12 0 12 12v120a16 16 0 0 1-16 16H22a16 16 0 0 1-16-16z', top: 70, cap: <><rect x="34" y="30" width="24" height="28" rx="4" className="a-cap" /><path d="M42 30V14h34v10" className="a-pump" /></> },
  }[kind];
  const bottom = 206;
  const y = shapes.top + (bottom - shapes.top) * (1 - lv);
  return (
    <svg width={w} height={h} viewBox="0 0 92 210" role="img" aria-label={`About ${Math.round(lv * 100)}% left`} className="art">
      <defs><clipPath id={`c${id}`}><path d={shapes.body} /></clipPath></defs>
      {shapes.cap}
      <path d={shapes.body} className="a-body" />
      <g clipPath={`url(#c${id})`}>
        <rect x="0" y={y} width="92" height="220" className="a-liquid" />
        <path d={`M0 ${y} q11.5 -4 23 0 t23 0 t23 0 t23 0`} className="a-shine" />
      </g>
      <path d={shapes.body} className="a-line" />
    </svg>
  );
}

/** Top-down head with the zone to work on lit up. */
export function ScalpMap({ zone, size = 220 }: { zone?: Zone; size?: number }) {
  const id = useId().replace(/:/g, '');
  const on = (z: Zone) => (zone === z ? 'zone on' : 'zone');
  return (
    <svg width={size} height={size} viewBox="0 0 230 230" role="img" aria-label={zone ? `Work on the ${zone} of your scalp` : 'Scalp map'} className="scalp">
      <defs><clipPath id={`h${id}`}><ellipse cx="115" cy="120" rx="62" ry="80" /></clipPath></defs>
      <path d="M106 40 L115 30 L124 40" className="s-nose" />
      <ellipse cx="49" cy="124" rx="8" ry="16" className="s-ear" />
      <ellipse cx="181" cy="124" rx="8" ry="16" className="s-ear" />
      <ellipse cx="115" cy="120" rx="62" ry="80" className="s-head" />
      <g clipPath={`url(#h${id})`}>
        <rect x="40" y="38" width="150" height="46" className={on('front')} />
        <rect x="80" y="84" width="70" height="68" className={on('top')} />
        <path d="M40 84h40v84H40zM150 84h40v84h-40z" className={on('sides')} />
        <path d="M80 152h70v16h40v40H40v-40h40z" className={on('back')} />
        <g className="s-part">
          <line x1="115" y1="42" x2="115" y2="200" />
          <line x1="96" y1="42" x2="91" y2="200" />
          <line x1="134" y1="42" x2="139" y2="200" />
        </g>
      </g>
      <ellipse cx="115" cy="120" rx="62" ry="80" className="s-line" />
    </svg>
  );
}

/** 90 ticks, one per day. The ring is the log. */
export function TickRing({ marks, size = 220 }: { marks: DayMark[]; size?: number }) {
  const c = size / 2, n = marks.length;
  const r2 = c - 4, r1 = c - 18;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="ticks">
      {marks.map((m, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
        const ra = m === 'today' ? r1 - 5 : r1, rb = m === 'today' ? r2 + 1 : r2;
        return (
          <line key={i} x1={c + ra * Math.cos(a)} y1={c + ra * Math.sin(a)} x2={c + rb * Math.cos(a)} y2={c + rb * Math.sin(a)}
                className={`tk ${m}`} style={{ animationDelay: `${Math.min(i, 60) * 12}ms` }} />
        );
      })}
      {[28, 56, 84].map((d) => {
        const a = -Math.PI / 2 + (d * 2 * Math.PI) / n;
        return <circle key={d} cx={c + (r1 - 12) * Math.cos(a)} cy={c + (r1 - 12) * Math.sin(a)} r="2.6" className="tk-month" />;
      })}
    </svg>
  );
}
