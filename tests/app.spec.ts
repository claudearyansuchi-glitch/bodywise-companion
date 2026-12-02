import { test as base, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const test = base.extend<{ errors: string[] }>({
  errors: [async ({ page }, use) => {
    const errs: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    page.on('pageerror', (e) => errs.push(String(e)));
    await use(errs);
    expect(errs, 'console errors').toEqual([]);
  }, { auto: true }],
});

const KEY = 'bw-companion-v4';
const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const ago = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
const TIMES = { serum: { am: '08:00', pm: '21:30' }, gummies: { day: '13:30' }, underarm: { am: '08:00' }, bodywash: { day: '19:00' } } as const;

async function seed(page: Page, o: Record<string, unknown> = {}) {
  const product = (o.product as keyof typeof TIMES) ?? 'serum';
  const start = (o.start as string) ?? ago(20);
  const s = { product, start, packDays: 30, packOpened: start, sessions: [], checks: {}, times: TIMES[product], voice: 'off', sample: false, installSeen: true, ...o };
  await page.goto('/');
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(s)]);
  await page.reload();
  await expect(page.getByTestId('day')).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(async () => {
    localStorage.clear();
    await new Promise((r) => { const q = indexedDB.deleteDatabase('bw-photos-v3'); q.onsuccess = q.onerror = q.onblocked = () => r(null); });
  });
  await page.reload();
});

/* ---------- onboarding ---------- */
for (const [key, name] of [['serum', 'Hair Growth Roll-On Serum'], ['gummies', 'Biotin Hair Gummies'], ['underarm', '6% AHA BHA Underarm Roll On'], ['bodywash', '1% Salicylic Acid Body Wash']] as const) {
  test(`onboarding: ${key} starts on day 1`, async ({ page }) => {
    await page.locator(`[data-product=${key}]`).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
    await page.locator('#go').click();
    await expect(page.getByTestId('day')).toHaveText('1');
    await expect(page.getByTestId('phase')).not.toBeEmpty();
    await expect(page.getByTestId('tile-progress')).toContainText('Soon');
  });
}

test('onboarding: start date options set the day count', async ({ page }) => {
  await page.locator('[data-product=serum]').click();
  await page.getByRole('button', { name: '1 wk' }).click();
  await page.locator('#go').click();
  await expect(page.getByTestId('day')).toHaveText('8');
});

test('onboarding: earlier date picker', async ({ page }) => {
  await page.locator('[data-product=underarm]').click();
  await page.getByRole('button', { name: 'Earlier' }).click();
  await page.locator('#start').fill(ago(30));
  await page.locator('#go').click();
  await expect(page.getByTestId('day')).toHaveText('31');
});

test('QR link preselects the pack', async ({ page }) => {
  await page.goto('/?pack=gummies');
  await expect(page.getByText('Scanned from your pack')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Biotin Hair Gummies');
});

/* ---------- daily ---------- */
test('gummies: one tap logs the day and undo reverts it', async ({ page }) => {
  await seed(page, { product: 'gummies' });
  await expect(page.locator('#start-routine')).toHaveText(/I took it/);
  await page.locator('#start-routine').click();
  await expect(page.getByTestId('tile-week')).toContainText('1/7');
  await page.locator('#undo').click();
  await expect(page.getByTestId('tile-week')).toContainText('0/7');
});

test('serum: guided routine runs all four zones and logs the session', async ({ page }) => {
  await seed(page);
  await page.locator('#start-routine').click();
  await expect(page.getByText('Step 1 of 4')).toBeVisible();
  await page.locator('#voice').click(); // English
  await page.locator('#voice').click(); // Hindi
  await page.locator('#voice').click(); // off
  for (let i = 0; i < 4; i++) await page.locator('#next').click();
  await expect(page.getByRole('heading', { name: /done/i })).toBeVisible();
  await page.locator('#routine-back').click();
  await expect(page.getByTestId('tile-week')).toContainText('1/14');
  await expect(page.locator('#undo')).toBeVisible();
});

test('underarm: dry timer step counts down', async ({ page }) => {
  await seed(page, { product: 'underarm' });
  await page.locator('#start-routine').click();
  await page.locator('#next').click();
  await expect(page.getByText('2:00').or(page.getByText('1:59'))).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(page.getByText('2:00')).toHaveCount(0);
});

test('mark already done, then persists after reload', async ({ page }) => {
  await seed(page, { product: 'bodywash' });
  await page.locator('#mark').click();
  await expect(page.getByTestId('tile-week')).toContainText('1/7');
  await page.reload();
  await expect(page.getByTestId('tile-week')).toContainText('1/7');
  await expect(page.locator('#undo')).toBeVisible();
});

test('browser back closes the routine instead of leaving', async ({ page }) => {
  await seed(page);
  await page.locator('#start-routine').click();
  await expect(page.locator('#next')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#next')).toHaveCount(0);
  await expect(page.getByTestId('day')).toBeVisible();
});

/* ---------- weekly check ---------- */
test('weekly check: save blocked until a verdict, then tile updates', async ({ page }) => {
  await seed(page);
  await page.locator('#weekly').click();
  await expect(page.locator('#save-week')).toBeDisabled();
  await page.locator('[data-verdict=less]').click();
  await expect(page.locator('#save-week')).toBeEnabled();
  await page.locator('#save-week').click();
  await expect(page.getByTestId('tile-progress')).toContainText('Less');
  await expect(page.locator('#weekly')).toContainText('done');
});

test('weekly check: gallery photo saves and builds the reel', async ({ page }) => {
  await seed(page, { start: ago(10) });
  const png = readFileSync('public/icon-512.png');
  // week 2 photo
  await page.locator('#weekly').click();
  await page.locator('#cam-file').setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: png });
  await page.locator('[data-verdict=same]').click();
  await page.locator('#save-week').click();
  await expect(page.locator('#weekly')).toContainText('done');
  // add one for an earlier week through storage-free UI path: retake counts as same week, so seed another
  await page.evaluate(async (bytes) => {
    const blob = new Blob([new Uint8Array(bytes)], { type: 'image/png' });
    await new Promise((res, rej) => {
      const r = indexedDB.open('bw-photos-v3', 1);
      r.onsuccess = () => { const tx = r.result.transaction('photos', 'readwrite'); tx.objectStore('photos').put({ id: 'w1', date: '2020-01-01', week: 1, blob }); tx.oncomplete = () => res(null); tx.onerror = () => rej(tx.error); };
      r.onerror = () => rej(r.error);
    });
  }, [...png]);
  await page.reload();
  await expect(page.locator('#open-reel')).toBeVisible();
  await page.locator('#open-reel').click();
  await expect(page.getByTestId('reel-canvas')).toBeVisible();
  await page.getByRole('button', { name: 'Close reel' }).click();
  await page.getByTestId('tile-progress').click();
  await expect(page.getByTestId('compare')).toBeVisible();
});

test('weekly check: live camera capture works', async ({ page }) => {
  await seed(page);
  await page.locator('#weekly').click();
  const shutter = page.locator('#shutter');
  await expect(shutter).toBeEnabled({ timeout: 10000 });
  await shutter.click();
  await page.locator('[data-verdict=more]').click();
  await expect(page.locator('#save-week')).toHaveText(/Save week/);
  await page.locator('#save-week').click();
  await expect(page.getByTestId('tile-progress')).toContainText('More');
});

/* ---------- progress ---------- */
test('progress verdict reads the weekly answers', async ({ page }) => {
  await seed(page, { start: ago(40), checks: { 1: 'same', 2: 'same', 3: 'same', 4: 'less', 5: 'less' } });
  await page.getByTestId('tile-progress').click();
  await expect(page.getByTestId('verdict')).toHaveText("It's working.");
  await expect(page.getByTestId('vd')).toHaveCount(6);
});

test('progress verdict suggests an expert when nothing changes late', async ({ page }) => {
  const checks = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i + 1, 'same']));
  await seed(page, { start: ago(72), checks });
  await page.getByTestId('tile-progress').click();
  await expect(page.getByTestId('verdict')).toHaveText('Time to ask.');
});

/* ---------- pack ---------- */
test('pack: days left, reorder link, new pack and validation', async ({ page }) => {
  await seed(page, { start: ago(25) });
  await expect(page.getByTestId('tile-pack')).toContainText('5 days');
  await page.getByTestId('tile-pack').click();
  await expect(page.getByTestId('reorder')).toContainText('4 days for delivery');
  await expect(page.locator('#reorder')).toHaveAttribute('href', /^https:\/\/(www\.)?bebodywise\.com\/product\//);
  await page.locator('#newPack').click();
  await expect(page.getByTestId('days-left')).toHaveText('30 days');
  await page.getByRole('button', { name: /A pack lasts me/ }).click();
  await page.locator('#uses').fill('2');
  await page.locator('#uses-save').click();
  await expect(page.getByRole('alert')).toContainText('whole number of days from 5 to 200');
  await page.locator('#uses').fill('45');
  await page.locator('#uses-save').click();
  await expect(page.getByTestId('days-left')).toHaveText('45 days');
  await expect(page.getByTestId('summary')).toContainText('week 4');
});

/* ---------- help, week, menu ---------- */
test('help: questions expand and the expert link is https', async ({ page }) => {
  await seed(page);
  await page.getByRole('button', { name: 'Is this normal?' }).click();
  const q = page.locator('details summary, [aria-expanded]').first();
  await q.click();
  await expect(page.locator('#expert')).toHaveAttribute('href', /^https:\/\//);
});

test('week sheet shows milestones', async ({ page }) => {
  await seed(page);
  await page.getByTestId('tile-week').click();
  await expect(page.getByTestId('milestone')).toHaveCount(3);
  await expect(page.getByText('Coming up')).toBeVisible();
});

test('menu: calendar file downloads with daily, weekly and reorder events', async ({ page }) => {
  await seed(page);
  await page.getByRole('button', { name: 'More' }).click();
  await page.locator('#t-pm').fill('22:15');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#ics').click()]);
  expect(dl.suggestedFilename()).toBe('bodywise-serum-reminders.ics');
  const text = readFileSync((await dl.path())!, 'utf8');
  expect(text).toContain('BEGIN:VCALENDAR');
  expect(text).toContain('T221500');
  expect(text).toContain('FREQ=WEEKLY');
  expect(text).toContain('Reorder');
});

test('menu: change product clears everything', async ({ page }) => {
  await seed(page);
  await page.getByRole('button', { name: 'More' }).click();
  await page.getByRole('button', { name: 'Change product' }).click();
  await page.getByRole('button', { name: 'Yes, start over' }).click();
  await expect(page.locator('[data-product=serum]')).toBeVisible();
  expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBeNull();
});

/* ---------- sample ---------- */
test('sample journey loads week 6 and can be left', async ({ page }) => {
  await page.locator('#demo').click();
  await expect(page.getByTestId('day')).toHaveText('41');
  await expect(page.getByText('Sample journey · week 6')).toBeVisible();
  await expect(page.locator('#open-reel')).toBeVisible();
  await page.locator('#open-reel').click();
  await expect(page.getByTestId('reel-canvas')).toBeVisible();
  await page.getByRole('button', { name: 'Close reel' }).click();
  await page.getByRole('button', { name: 'Start my own' }).click();
  await expect(page.locator('[data-product=serum]')).toBeVisible();
});

test('reel exports a video where the browser supports it', async ({ page }) => {
  test.setTimeout(60000);
  await page.locator('#demo').click();
  await page.locator('#open-reel').click();
  const supported = await page.evaluate(() => typeof MediaRecorder !== 'undefined');
  test.skip(!supported, 'no MediaRecorder');
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.locator('#reel-save').click()]);
  expect(dl.suggestedFilename()).toMatch(/^my-serum-reel\.(mp4|webm)$/);
});

/* ---------- robustness ---------- */
test('works when localStorage is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
  });
  await page.goto('/');
  await page.locator('[data-product=serum]').click();
  await page.locator('#go').click();
  await expect(page.getByTestId('day')).toHaveText('1');
  await page.locator('#mark').click();
  await expect(page.getByTestId('tile-week')).toContainText('1/14');
});

for (const w of [360, 320]) {
  test(`no horizontal overflow at ${w}px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 740 });
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    expect(await fits()).toBe(true);
    await page.locator('#demo').click();
    await expect(page.getByTestId('day')).toBeVisible();
    expect(await fits()).toBe(true);
    for (const t of ['tile-progress', 'tile-pack', 'tile-week']) {
      await page.getByTestId(t).click();
      expect(await fits(), t).toBe(true);
      await page.keyboard.press('Escape');
    }
  });
}

test('no em dashes in any screen', async ({ page }) => {
  const check = async () => expect(await page.evaluate(() => document.body.innerText)).not.toMatch(/—/);
  await check();
  await page.locator('#demo').click();
  await check();
  for (const t of ['tile-progress', 'tile-pack', 'tile-week']) {
    await page.getByTestId(t).click(); await check(); await page.keyboard.press('Escape');
  }
  await page.getByRole('button', { name: 'Is this normal?' }).click(); await check(); await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'More' }).click(); await check();
  await page.getByRole('button', { name: 'Behind this concept' }).click(); await check();
});

test('tap targets are at least 44px', async ({ page }) => {
  await page.locator('#demo').click();
  await expect(page.getByTestId('day')).toBeVisible();
  const small = await page.evaluate(() => [...document.querySelectorAll('button, a, input, [role=button]')]
    .filter((el) => (el as HTMLElement).offsetParent !== null)
    .map((el) => { const r = el.getBoundingClientRect(); return { t: (el.textContent || el.getAttribute('aria-label') || el.id).trim().slice(0, 30), w: r.width, h: r.height }; })
    .filter((r) => r.w < 44 || r.h < 44));
  expect(small).toEqual([]);
});

/* ---------- screenshots ---------- */
for (const scheme of ['light', 'dark'] as const) {
  test(`screenshots ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await page.screenshot({ path: `shots/test-${scheme}-onboarding.png` });
    await page.locator('#demo').click();
    await expect(page.getByTestId('day')).toBeVisible();
    await page.waitForTimeout(400);
    await page.screenshot({ path: `shots/test-${scheme}-home.png`, fullPage: true });
  });
}
