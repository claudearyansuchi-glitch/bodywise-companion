import type { Lang } from './data';

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

function pickVoice(lang: Lang): SpeechSynthesisVoice | undefined {
  const vs = speechSynthesis.getVoices();
  const want = lang === 'hi' ? ['hi-IN', 'hi'] : ['en-IN', 'en-GB', 'en-US', 'en'];
  for (const w of want) {
    const v = vs.find((x) => x.lang.replace('_', '-').toLowerCase().startsWith(w.toLowerCase()));
    if (v) return v;
  }
  return undefined;
}

export const hasVoice = (lang: Lang) => canSpeak() && (lang === 'en' || !!pickVoice('hi'));

export function speak(text: string, lang: Lang) {
  if (!canSpeak()) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice(lang);
    if (v) u.voice = v;
    u.lang = lang === 'hi' ? 'hi-IN' : v?.lang ?? 'en-IN';
    u.rate = lang === 'hi' ? 0.95 : 1;
    speechSynthesis.speak(u);
  } catch { /* voice is a bonus, never a blocker */ }
}

export function hush() { try { if (canSpeak()) speechSynthesis.cancel(); } catch { /* ignore */ } }
