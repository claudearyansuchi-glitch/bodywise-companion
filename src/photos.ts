// Photos live only in this browser (IndexedDB). Nothing is uploaded.
// In the sample journey they live in memory and vanish on exit.
import { makeSamplePhotos } from './sampleArt';

export interface Photo { id: string; date: string; week: number; blob: Blob; sample?: boolean }

const DB = 'bw-photos-v3';
const STORE = 'photos';
let memory: Photo[] = [];
let sampleMem: Photo[] | null = null;

function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    try {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    } catch (e) { rej(e); }
  });
}

function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  return open().then((db) => new Promise((res, rej) => {
    const tx = db.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    tx.oncomplete = () => res(req ? (req.result as T) : undefined);
    tx.onerror = () => rej(tx.error);
  }));
}

const byWeek = (a: Photo, b: Photo) => a.week - b.week || a.date.localeCompare(b.date) || a.id.localeCompare(b.id);

/** One photo per week: the latest taken that week. */
export const perWeek = (all: Photo[]) => {
  const m = new Map<number, Photo>();
  for (const p of [...all].sort(byWeek)) m.set(p.week, p);
  return [...m.values()].sort(byWeek);
};

export async function listPhotos(sample: boolean): Promise<Photo[]> {
  if (sample) {
    if (!sampleMem) sampleMem = await makeSamplePhotos(5);
    return [...sampleMem].sort(byWeek);
  }
  try {
    const all = (await run<Photo[]>('readonly', (s) => s.getAll())) ?? [];
    return all.sort(byWeek);
  } catch { return [...memory].sort(byWeek); }
}

export async function addPhoto(p: Photo, sample: boolean) {
  if (sample) { sampleMem = [...(sampleMem ?? []).filter((m) => m.week !== p.week), { ...p, sample: true }]; return; }
  memory = [...memory.filter((m) => m.id !== p.id), p];
  try { await run('readwrite', (s) => s.put(p)); } catch { /* memory only */ }
}

export async function deletePhoto(id: string, sample: boolean) {
  if (sample) { sampleMem = (sampleMem ?? []).filter((m) => m.id !== id); return; }
  memory = memory.filter((m) => m.id !== id);
  try { await run('readwrite', (s) => s.delete(id)); } catch { /* ignore */ }
}

export async function clearPhotos() {
  memory = [];
  sampleMem = null;
  try { await run('readwrite', (s) => s.clear()); } catch { /* ignore */ }
}

export function resetSample() { sampleMem = null; }

export async function shrink(src: Blob, max = 1080): Promise<Blob> {
  const url = URL.createObjectURL(src);
  try {
    const img = await loadImage(url);
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.width * k));
    c.height = Math.max(1, Math.round(img.height * k));
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('blob'))), 'image/jpeg', 0.86));
  } finally { URL.revokeObjectURL(url); }
}

export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => rej(new Error('bad image'));
    i.src = url;
  });
}
