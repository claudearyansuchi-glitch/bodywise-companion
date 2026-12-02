import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

/** Android back button / browser back closes the top layer instead of leaving the app. */
const layers: { close: () => void }[] = [];
if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => { layers.pop()?.close(); });
}
export function useBack(open: boolean, onClose: () => void) {
  const cb = useRef(onClose);
  cb.current = onClose;
  useEffect(() => {
    if (!open) return;
    const entry = { close: () => cb.current() };
    layers.push(entry);
    try { history.pushState({ layer: layers.length }, ''); } catch { /* sandboxed */ }
    return () => { const i = layers.indexOf(entry); if (i >= 0) layers.splice(i, 1); };
  }, [open]);
}

export function Sheet({ open, onClose, label, children, tall }:
  { open: boolean; onClose: () => void; label: string; children: ReactNode; tall?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useBack(open, onClose);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const t = setTimeout(() => ref.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { clearTimeout(t); document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus?.(); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="scrim" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} className={`sheet ${tall ? 'tall' : ''}`} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>
        <div className="grab" aria-hidden="true" />
        <button className="sheet-x" aria-label="Close" onClick={onClose}><X size={20} /></button>
        <div className="sheet-in">{children}</div>
      </div>
    </div>
  );
}

export const buzz = (ms: number | number[]) => { try { navigator.vibrate?.(ms); } catch { /* unsupported */ } };

export const isIOS = () => /iPhone|iPad|iPod/i.test(navigator.userAgent);
