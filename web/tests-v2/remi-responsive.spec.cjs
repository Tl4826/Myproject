const { test, expect } = require('@playwright/test');
const { mockAuth } = require('./mock-auth.cjs');

for (const width of [320, 375, 390, 768]) {
  for (const signedIn of [false, true]) {
    test('Remi #100 header ' + width + 'px, signedIn=' + signedIn, async ({ page }, testInfo) => {
      await mockAuth(page);
      if (signedIn) {
        await page.route('**/api/social-auth', route => route.fulfill({
          json: { user: { id: 'qa-responsive', email: 'qa-responsive@example.com', name: 'QA', provider: 'email' } }
        }));
        await page.route(url => ['/api/diary', '/api/next-diary'].includes(url.pathname), route => route.fulfill({ json: { meals: [] } }));
      }
      await page.setViewportSize({ width, height: 812 });
      await page.goto('/contact');
      const header = page.locator('header');
      const cta = header.getByRole('link', { name: signedIn ? 'Vào ứng dụng' : 'Đăng nhập', exact: true });
      await expect(cta).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const mobile = header.getByLabel('Menu điều hướng');
      const desktop = header.getByRole('navigation', { name: 'Điều hướng chính', exact: true });
      const brand = header.getByRole('link', { name: /Logo NutriVN/ });
      const boxes = await Promise.all([brand.boundingBox(), (width < 768 ? mobile : desktop).boundingBox(), cta.boundingBox()]);
      for (const box of boxes) {
        expect(box).not.toBeNull();
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
      }
      expect(boxes[0].x + boxes[0].width).toBeLessThanOrEqual(boxes[1].x + 1);
      expect(boxes[1].x + boxes[1].width).toBeLessThanOrEqual(boxes[2].x + 1);
      expect(boxes[2].height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
      await expect(page.locator('footer a[href*="facebook.com"], footer a[href*="zalo.me"]')).toHaveCount(0);
      await page.screenshot({ path: testInfo.outputPath('contact-after.png') });
      if (width < 768) {
        await expect(desktop).toBeHidden();
        await mobile.focus();
        await page.keyboard.press('Enter');
        const nav = header.getByRole('navigation', { name: 'Điều hướng di động' });
        await expect(nav).toBeVisible();
        const b = await nav.boundingBox();
        expect(b.x).toBeGreaterThanOrEqual(0);
        expect(b.x + b.width).toBeLessThanOrEqual(width + 1);
        await page.screenshot({ path: testInfo.outputPath('mobile-menu.png') });
        await nav.getByRole('link', { name: 'Giới thiệu' }).click();
        await expect(page).toHaveURL(/\/about\/?$/);
        await expect(header.getByRole('navigation', { name: 'Điều hướng di động' })).toBeHidden();
      } else {
        await expect(mobile).toBeHidden();
        await expect(desktop).toBeVisible();
      }

    });
  }
}

for (const route of ['/login', '/dangki']) {
  test('Remi #100 placeholder contrast on ' + route, async ({ page }, testInfo) => {
    await mockAuth(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(route);
    const field = page.getByPlaceholder('Email');
    await expect(field).toBeVisible();
    const ratio = await field.evaluate(el => {
      const rgb = color => {
        // Chromium serializes these Tailwind sRGB colors as rgb()/rgba().
        const match = /^rgba?\(\s*([0-9.]+)[,\s]+([0-9.]+)[,\s]+([0-9.]+)(?:\s*[,/]\s*([0-9.]+))?\s*\)$/i.exec(color);
        if (!match) throw new Error('Unsupported CSS color: ' + color);
        const channels = match.slice(1, 4).map(Number);
        const alpha = match[4] === undefined ? 1 : Number(match[4]);
        if (channels.some(c => !Number.isFinite(c) || c < 0 || c > 255) || !Number.isFinite(alpha) || alpha < 0 || alpha > 1) {
          throw new Error('Invalid CSS color: ' + color);
        }
        return [...channels, alpha];
      };
      const luminance = channels => channels.slice(0, 3).map(c => c / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((a, c, i) => a + c * [.2126, .7152, .0722][i], 0);
      const bg = rgb(getComputedStyle(el).backgroundColor);
      const fg = rgb(getComputedStyle(el, '::placeholder').color);
      if ((bg[3] ?? 1) !== 1 || (fg[3] ?? 1) !== 1) throw new Error('Expected opaque colors');
      const values = [luminance(bg), luminance(fg)].sort((a, b) => b - a);
      return (values[0] + .05) / (values[1] + .05);
    });
    expect(ratio).toBeGreaterThanOrEqual(4.5);
    await page.screenshot({ path: testInfo.outputPath('contrast.png') });
  });
}
