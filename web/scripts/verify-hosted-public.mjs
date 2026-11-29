import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const output = 'hosted-evidence';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const result = { origin: 'https://myproject.tl04082006.workers.dev', startedUtc: new Date().toISOString(), routes: [], consent: {}, providerIngestion: 'not verified' };
try {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const page = await context.newPage();
  page.setDefaultTimeout(95000);
  // Isolate analytics transport; this is a UI/configuration check, not a vendor receipt.
  let blocked = 0;
  for (const pattern of ['https://*.googletagmanager.com/**', 'https://*.google-analytics.com/**', 'https://*.analytics.google.com/**', 'https://*.sentry.io/**']) {
    await context.route(pattern, route => { blocked++; return route.abort(); });
  }
  for (const route of ['/', '/about', '/contact']) {
    const response = await page.goto(result.origin + route, { waitUntil: 'domcontentloaded', timeout: 95000 });
    await page.locator('main').first().waitFor({ state: 'visible' });
    const status = response?.status();
    const finalPath = new URL(page.url()).pathname;
    if (status !== 200 || finalPath !== route) throw new Error('Unexpected response on ' + route + ': ' + status + ' ' + finalPath);
    result.routes.push({ route, status, title: await page.title() });
  }
  const header = page.locator('header');
  const menu = header.getByLabel('Menu điều hướng');
  await menu.waitFor({ state: 'visible' });
  const signIn = header.getByRole('link', { name: 'Đăng nhập', exact: true });
  await signIn.waitFor({ state: 'visible' });
  const a = await menu.boundingBox(), b = await signIn.boundingBox();
  if (!a || !b || a.x + a.width > b.x + 1 || b.x + b.width > 376) throw new Error('Mobile header overlap');
  result.mobileHeader = 'PASS at 375px, anonymous contact';
  const consent = page.getByRole('complementary', { name: 'Tùy chọn đo lường' });
  result.consent.controlVisible = await consent.isVisible();
  if (result.consent.controlVisible) {
    result.consent.defaultStorage = await page.evaluate(() => localStorage.getItem('nv_optional_diagnostics'));
    if (result.consent.defaultStorage !== null) throw new Error('Expected clean browser');
    await consent.getByRole('button', { name: 'Cho phép', exact: true }).click();
    await page.waitForFunction(() => localStorage.getItem('nv_optional_diagnostics') === 'yes');
    result.consent.optInPersisted = true;
    result.consent.gaPageViewQueued = await page.evaluate(() => (window.dataLayer || []).some(entry => entry[0] === 'event' && entry[1] === 'page_view' && entry[2]?.page_location === location.origin + location.pathname));
    await consent.getByRole('button', { name: 'Từ chối / tắt' }).click();
    await page.waitForFunction(() => localStorage.getItem('nv_optional_diagnostics') === 'no');
    result.consent.optOutPersisted = true;
  } else {
    result.consent.status = 'not available; build configuration needs review';
  }
  result.blockedProviderRequests = blocked;
  await page.screenshot({ path: output + '/contact-375.png', fullPage: true });
} catch (err) {
  result.error = err.message;
  process.exitCode = 1;
} finally {
  await writeFile(output + '/public-ui.json', JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
  await browser.close();
}
