import { test as base, expect, type Page } from '@playwright/test';

const test = base.extend<{ errors: string[] }>({
  errors: async ({ page }, use) => {
    const errs: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    page.on('pageerror', (e) => errs.push(String(e)));
    await use(errs);
    expect(errs, 'console errors').toEqual([]);
  },
});

const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const ago = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
const KEY = 'bw-companion-v2';

async function seed(page: Page, o: Partial<Record<string, unknown>> = {}) {
  const start = (o.start as string) ?? ago(32);
  const s = { product: 'serum', start, freq: 7, packDays: 30, packOpened: start, logs: [], checks: [], sample: false, ...o };
  await page.goto('/');
  await page.evaluate(([k, v]) => localStorage.setItem(k as string, v as string), [KEY, JSON.stringify(s)]);
  await page.reload();
}
const tab = (page: Page, name: string) => page.getByRole('tab', { name }).click();

test.beforeEach(async ({ page }) => { await page.goto('/'); await page.evaluate(() => localStorage.clear()); await page.reload(); });

for (const [key, name] of [['serum', 'Hair Growth Roll-On Serum'], ['gummies', 'Biotin Hair Gummies'], ['underarm', '6% AHA BHA Underarm Roll On'], ['bodywash', '1% Salicylic Acid Body Wash']] as const) {
  test(`onboarding: ${key}`, async ({ page, errors }) => {
    await page.locator(`[data-product=${key}]`).click();
    await expect(page.locator('#start')).toBeVisible();
    if (key === 'gummies') {
      await expect(page.locator('[data-freq]')).toHaveCount(1);
      await expect(page.locator('[data-freq="7"]')).toHaveAttribute('aria-pressed', 'true');
    } else {
      await page.locator('[data-freq="5"]').click();
      await expect(page.locator('[data-freq="5"]')).toHaveAttribute('aria-pressed', 'true');
    }
    await page.locator('#go').click();
    await expect(page.getByTestId('day')).toHaveText('1');
    await expect(page.getByText(name).first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('log today, undo, weekly count', async ({ page }) => {
  await seed(page, { start: ago(10) });
  await tab(page, 'Today');
  await expect(page.getByTestId('week-count')).toHaveText('0');
  await page.locator('#log').click();
  await expect(page.getByTestId('week-count')).toHaveText('1');
  await expect(page.getByTestId('streak')).toHaveText('1');
  await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
  await page.locator('#log').click();
  await expect(page.getByTestId('week-count')).toHaveText('0');
  await expect(page.getByTestId('streak')).toHaveText('0');
});

test('timeline highlights week 5 for a start 32 days ago', async ({ page }) => {
  await seed(page, { start: ago(32) });
  await expect(page.getByTestId('day')).toHaveText('33');
  await tab(page, 'Timeline');
  const now = page.locator('[data-testid=tl-row][data-current=true]');
  await expect(now).toHaveCount(1);
  await expect(now).toContainText('Weeks 5 to 8');
  await expect(now).toContainText('You are here');
});

test('check-in flow', async ({ page }) => {
  await seed(page, { start: ago(32) });
  await expect(page.getByTestId('chip-checkin')).toBeVisible();
  await expect(page.getByText('Weeks 3 to 8 are when most people')).toBeVisible();
  await tab(page, 'Check-in');
  await page.locator('[data-adh=yes]').click({ force: true });
  await expect(page.getByRole('alert')).toHaveText('Pick a rating first.');
  await expect(page.locator('[data-adh=yes]')).toHaveAttribute('aria-pressed', 'false');
  await page.locator('[data-score="3"]').click();
  await expect(page.locator('[data-score="3"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-adh=yes]').click();
  await expect(page.locator('[data-adh=yes]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('pt')).toHaveCount(1);
  await expect(page.getByTestId('insight')).toBeVisible();
  await tab(page, 'Home');
  await expect(page.getByTestId('chip-checkin')).toHaveCount(0);
});

test('chart point count, rising insight, flat insights', async ({ page }) => {
  await seed(page, { start: ago(32), checks: [{ week: 1, score: 2, adh: 'yes' }, { week: 2, score: 2, adh: 'yes' }, { week: 3, score: 4, adh: 'yes' }, { week: 4, score: 4, adh: 'yes' }] });
  await tab(page, 'Check-in');
  await expect(page.getByTestId('pt')).toHaveCount(4);
  await expect(page.getByTestId('insight')).toContainText('Rising');
  await seed(page, { start: ago(32), checks: [{ week: 1, score: 2, adh: 'no' }, { week: 2, score: 2, adh: 'no' }, { week: 3, score: 2, adh: 'yes' }] });
  await tab(page, 'Check-in');
  await expect(page.getByTestId('insight')).toContainText('missed');
  await seed(page, { start: ago(32), checks: [{ week: 1, score: 2, adh: 'yes' }, { week: 2, score: 2, adh: 'yes' }] });
  await tab(page, 'Check-in');
  await expect(page.getByTestId('insight')).toContainText('normal before week 8');
  await seed(page, { start: ago(75), checks: [{ week: 1, score: 2, adh: 'yes' }, { week: 6, score: 2, adh: 'yes' }, { week: 9, score: 2, adh: 'yes' }] });
  await tab(page, 'Check-in');
  await expect(page.getByTestId('insight')).toContainText('ask a Bodywise expert');
});

test('help accordion and expert link', async ({ page }) => {
  await seed(page);
  await tab(page, 'Normal?');
  const first = page.locator('details').first();
  await first.locator('summary').click();
  await expect(first).toHaveAttribute('open', '');
  await expect(first.locator('p')).toBeVisible();
  const href = await page.locator('#expert').getAttribute('href');
  expect(() => { const u = new URL(href!); if (u.protocol !== 'https:') throw new Error('not https'); }).not.toThrow();
  expect(href).toMatch(/bebodywise|apps\.apple\.com/);
});

test('refill', async ({ page }) => {
  await seed(page, { start: ago(10), packOpened: ago(10), packDays: 30 });
  await tab(page, 'Refill');
  await expect(page.getByTestId('days-left')).toHaveText('20 days');
  await expect(page.getByTestId('reorder')).toContainText('4 day delivery buffer');
  await page.locator('#uses').fill('0');
  await expect(page.getByRole('alert')).toContainText('5 to 200');
  await expect(page.getByTestId('days-left')).toHaveText('20 days');
  await page.locator('#uses').fill('abc');
  await expect(page.getByRole('alert')).toBeVisible();
  await page.locator('#uses').fill('40');
  await expect(page.getByTestId('days-left')).toHaveText('30 days');
  await page.locator('#newPack').click();
  await expect(page.getByTestId('uses-left')).toContainText('40 of 40');
  await expect(page.getByTestId('days-left')).toHaveText('40 days');
  expect(await page.locator('#reorder').getAttribute('href')).toMatch(/^https:\/\/bebodywise\.com\//);
});

test('persists after reload, change product resets', async ({ page }) => {
  await page.locator('[data-product=gummies]').click();
  await page.locator('#go').click();
  await tab(page, 'Today');
  await page.locator('#log').click();
  await page.reload();
  await tab(page, 'Today');
  await expect(page.getByTestId('week-count')).toHaveText('1');
  await page.getByRole('button', { name: 'Change product' }).click();
  await page.getByRole('button', { name: 'Yes, start over' }).click();
  await expect(page.getByRole('heading', { name: 'You opened the box. Now what?' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'You opened the box. Now what?' })).toBeVisible();
  await page.locator('[data-product=serum]').click();
  await page.locator('#go').click();
  await expect(page.getByTestId('day')).toHaveText('1');
  await tab(page, 'Today');
  await expect(page.getByTestId('week-count')).toHaveText('0');
});

test('sample data loads and exits', async ({ page }) => {
  await page.locator('#demo').click();
  await expect(page.getByText('Sample data:')).toBeVisible();
  await expect(page.getByTestId('day')).toHaveText('37');
  await tab(page, 'Check-in');
  await expect(page.getByTestId('pt')).toHaveCount(5);
  await page.getByRole('button', { name: 'Start my own' }).click();
  await expect(page.getByRole('heading', { name: 'You opened the box. Now what?' })).toBeVisible();
  await expect(page.getByText('Sample data:')).toHaveCount(0);
});

test('photo day 1 vs today stays local', async ({ page }) => {
  await seed(page);
  await tab(page, 'Check-in');
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  await page.locator('[data-photo=day1]').setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByAltText('Your day 1 photo')).toBeVisible();
  await page.reload();
  await tab(page, 'Check-in');
  await expect(page.getByAltText('Your day 1 photo')).toBeVisible();
  await page.getByRole('button', { name: 'Delete day 1 photo' }).click();
  await expect(page.getByAltText('Your day 1 photo')).toHaveCount(0);
});

for (const w of [360, 320]) {
  test(`no horizontal overflow at ${w}px on every screen`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 800 });
    const over = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(await over()).toBeLessThanOrEqual(0);
    await page.locator('[data-product=serum]').click();
    expect(await over()).toBeLessThanOrEqual(0);
    await page.locator('#demo').click();
    for (const t of ['Home', 'Today', 'Timeline', 'Check-in', 'Normal?', 'Refill']) {
      await tab(page, t);
      expect(await over(), t).toBeLessThanOrEqual(0);
    }
  });
}

test('no em dashes in UI text', async ({ page }) => {
  await page.locator('#demo').click();
  for (const t of ['Home', 'Today', 'Timeline', 'Check-in', 'Normal?', 'Refill']) {
    await tab(page, t);
    expect(await page.locator('body').innerText()).not.toContain('—');
  }
});

test('works when localStorage is blocked', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto('http://localhost:4173/');
  await page.locator('[data-product=gummies]').click();
  await page.locator('#go').click();
  await expect(page.getByTestId('day')).toHaveText('1');
  expect(errs).toEqual([]);
  await ctx.close();
});

test('screenshots light and dark', async ({ browser }) => {
  for (const scheme of ['light', 'dark'] as const) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme });
    const page = await ctx.newPage();
    await page.goto('http://localhost:4173/');
    await page.screenshot({ path: `shots/${scheme}-onboarding.png`, fullPage: true });
    await page.locator('#demo').click();
    for (const [t, f] of [['Home', 'home'], ['Today', 'today'], ['Timeline', 'timeline'], ['Check-in', 'checkin'], ['Normal?', 'help'], ['Refill', 'refill']]) {
      await tab(page, t);
      if (f === 'help') await page.locator('details').first().locator('summary').click();
      await page.waitForTimeout(1300);
      await page.screenshot({ path: `shots/${scheme}-${f}.png` });
    }
    await ctx.close();
  }
});
