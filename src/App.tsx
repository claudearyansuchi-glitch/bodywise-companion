import { useCallback, useEffect, useRef, useState } from 'react';
import { PRODUCTS, type ProductKey } from './data';
import { load, save, fresh, sampleState, today, type State } from './logic';
import { clearPhotos, resetSample } from './photos';
import Onboarding from './Onboarding';
import Home from './Home';

export default function App() {
  const [S, setS] = useState<State | null>(() => load());
  const [toast, setToast] = useState('');
  const timer = useRef<number>();

  const say = useCallback((m: string) => {
    setToast(m);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(''), 2600);
  }, []);
  const update = useCallback((next: State | null) => { save(next); setS(next); }, []);

  const reset = useCallback(async () => {
    const wasSample = S?.sample;
    update(null);
    if (wasSample) resetSample(); else await clearPhotos();
    window.scrollTo(0, 0);
  }, [S, update]);

  // Each pack's QR carries ?pack=serum etc, so the first screen already knows the product.
  const [qr] = useState<ProductKey | null>(() => {
    try {
      const k = new URLSearchParams(location.search).get('pack') as ProductKey | null;
      return k && PRODUCTS[k] ? k : null;
    } catch { return null; }
  });

  useEffect(() => {
    document.title = S ? `${PRODUCTS[S.product].short} · Bodywise Companion` : 'Bodywise Companion';
  }, [S]);

  return (
    <>
      {!S ? (
        <Onboarding
          preset={qr}
          onStart={(k, start) => { update(fresh(k, start > today() ? today() : start)); window.scrollTo(0, 0); }}
          onSample={() => { resetSample(); update(sampleState()); window.scrollTo(0, 0); say('Sample journey loaded'); }}
        />
      ) : (
        <Home S={S} update={update} say={say} reset={reset} />
      )}
      <div className={`toast ${toast ? 'on' : ''}`} role="status" aria-live="polite">{toast}</div>
    </>
  );
}
