import { useState } from 'react';
import { ArrowRight, Lock, Sparkles } from 'lucide-react';
import { PRODUCTS, PRODUCT_ORDER, type ProductKey } from './data';
import { addDays, today } from './logic';
import { PackArt } from './Art';
import { Sheet } from './ui';
import About from './About';

const WHEN: [number, string][] = [[0, 'Today'], [7, '1 wk'], [21, '2 to 4 wk']];

export default function Onboarding({ preset, onStart, onSample }:
  { preset: ProductKey | null; onStart: (k: ProductKey, start: string) => void; onSample: () => void }) {
  const [product, setProduct] = useState<ProductKey | null>(preset);
  const [when, setWhen] = useState(today());
  const [custom, setCustom] = useState(false);
  const [about, setAbout] = useState(false);
  const p = product ? PRODUCTS[product] : null;

  return (
    <div className="onb">
      {!p ? (
        <div className="onb-pick">
          <header className="onb-top">
            <span className="brand">Bodywise <span>Companion</span></span>
            <button className="link" onClick={() => setAbout(true)}>Behind this</button>
          </header>
          <h1 className="onb-h">Results take about 3 months.<br /><em>We'll get you there.</em></h1>
          <p className="onb-sub">Which pack do you have?</p>
          <div className="picks" role="group" aria-label="Choose your product">
            {PRODUCT_ORDER.map((k) => (
              <button key={k} className="pick" data-product={k} onClick={() => setProduct(k)}>
                <span className="pick-art"><PackArt kind={k} h={70} level={0.7} count={21} /></span>
                <span className="pick-for">{PRODUCTS[k].forLine}</span>
                <b>{PRODUCTS[k].short}</b>
                <span className="pick-size">{PRODUCTS[k].size}</span>
              </button>
            ))}
          </div>
          <button id="demo" className="demo" onClick={onSample}>
            <Sparkles size={18} aria-hidden="true" />
            <span><b>Just looking?</b> See week 6 with sample data</span>
            <ArrowRight size={18} aria-hidden="true" />
          </button>
          <p className="fineprint">Concept prototype by Aryan Duggal for the Mosaic Fellowship. Not an official Bodywise product.</p>
        </div>
      ) : (
        <div className="onb-one">
          <header className="onb-top">
            {!preset ? <button className="link" onClick={() => setProduct(null)}>Back</button> : <span className="brand">Bodywise <span>Companion</span></span>}
          </header>
          <div className="hero-pack">
            <div className="hero-glow" aria-hidden="true" />
            <PackArt kind={p.key} h={210} level={1} count={30} />
          </div>
          <p className="kicker">{preset ? 'Scanned from your pack' : 'Your pack'}</p>
          <h1 className="onb-name">{p.name}</h1>
          <p className="onb-meta">{p.size} · {p.slots.length === 2 ? 'twice a day' : 'once a day'}</p>

          <p className="onb-q" id="when-l">When did you start?</p>
          <div className="seg" role="group" aria-labelledby="when-l">
            {WHEN.map(([n, l]) => {
              const v = addDays(today(), -n);
              return <button key={l} aria-pressed={!custom && when === v} onClick={() => { setCustom(false); setWhen(v); }}>{l}</button>;
            })}
            <button aria-pressed={custom} onClick={() => setCustom(true)}>Earlier</button>
          </div>
          {custom && (
            <label className="date">
              <span>Start date</span>
              <input id="start" type="date" value={when} max={today()} onChange={(e) => setWhen(e.target.value || today())} />
            </label>
          )}
          <button id="go" className="btn primary big" onClick={() => onStart(p.key, when)}>Begin</button>
          <p className="trust"><Lock size={14} aria-hidden="true" /> No login. Nothing leaves this phone.</p>
        </div>
      )}
      <Sheet open={about} onClose={() => setAbout(false)} label="Behind this concept" tall><About /></Sheet>
    </div>
  );
}
