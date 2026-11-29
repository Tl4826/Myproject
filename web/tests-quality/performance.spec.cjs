
const { test, expect } = require('@playwright/test');
const { performance } = require('node:perf_hooks');
const { mockAuth } = require('../tests-v2/mock-auth.cjs');

const EMAIL = 'qa-performance@example.com';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aS5kAAAAASUVORK5CYII=',
  'base64'
);

// ====================================================
// PERFORMANCE TEST SETUP
// ====================================================

test.beforeEach(async ({ page }) => {
  // Use isolated Authentication and Diary fixtures.
  // No production account or Neon database access.
  await mockAuth(page);

  // Mock AI prediction only.
  await page.route('**/predict', route =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        mon: 'pizza',
        do_tin_cay: 0.92,
        chac_chan: true,
        top3: [
          {
            mon: 'pizza',
            do_tin_cay: 0.92
          }
        ]
      })
    })
  );

  await page.goto('/login');

  await page.getByPlaceholder('Email').fill(EMAIL);
  await page.getByPlaceholder('Mật khẩu').fill('Test123456');

  await page.getByRole('button', {
    name: 'Đăng nhập',
    exact: true
  }).click();

  await expect(page).toHaveURL(/\/home$/);

  const skip = page.getByRole('button', {
    name: 'Để sau'
  });

  if (await skip.isVisible()) {
    await skip.click();
  }
});

// ====================================================
// PERF-001: Home loading time
// ====================================================

test(
  'NV2-PERF-001 | Tải trang Home trong 10 giây',
  async ({ page }) => {
    const start = performance.now();

    await page.goto('/home');

    await expect(
      page.getByLabel('Chọn ảnh món ăn từ thư viện')
    ).toBeAttached();

    const elapsed = performance.now() - start;

    console.log(
      `PERF-001: Home ready = ${elapsed.toFixed(0)} ms`
    );

    expect(elapsed).toBeLessThan(10000);
  }
);

// ====================================================
// PERF-002: Repeated navigation
// ====================================================

test(
  'NV2-PERF-002 | Điều hướng Home và Diary liên tục',
  async ({ page }) => {
    const start = performance.now();

    for (let i = 0; i < 5; i++) {
      await page.goto('/diary');

      await expect(
        page.getByRole('heading', {
          name: /Nhật Ký Bữa Ăn Hôm Nay/i
        })
      ).toBeVisible();

      await page.goto('/home');

      await expect(
        page.getByLabel('Chọn ảnh món ăn từ thư viện')
      ).toBeAttached();
    }

    const elapsed = performance.now() - start;

    console.log(
      `PERF-002: 10 navigations = ${elapsed.toFixed(0)} ms`
    );

    expect(elapsed).toBeLessThan(15000);
  }
);

// ====================================================
// PERF-003: Render 100 diary meals
// ====================================================

test(
  'NV2-PERF-003 | Hiển thị nhật ký với 100 món ăn',
  async ({ page }) => {
    // Create one meal via the real frontend interaction
    // to obtain a meal structure from the current app.

    await page.getByLabel(
      'Chọn ảnh món ăn từ thư viện'
    ).setInputFiles({
      name: 'food.png',
      mimeType: 'image/png',
      buffer: PNG
    });

    const saveResponsePromise = page.waitForResponse(
      response =>
        /\/api\/diary(?:\?.*)?$/.test(response.url()) &&
        response.request().method() === 'POST'
    );

    await page.getByRole('button', {
      name: 'LƯU ƯỚC TÍNH VÀO NHẬT KÝ',
      exact: true
    }).click();

    const saveResponse = await saveResponsePromise;

    expect(saveResponse.status()).toBe(201);

    const saved = await saveResponse.json();

    expect(saved.meal).toBeTruthy();

    await expect(page).toHaveURL(/\/diary$/);

    const template = saved.meal;

    // Prepare a deterministic 100-meal dataset.
    // This measures frontend rendering with a
    // controlled API response, not database performance.

    const generated = Array.from(
      { length: 100 },
      (_, i) => ({
        ...template,
        id: `qa-perf-${i + 1}`,
        name: `Pizza QA ${i + 1}`
      })
    );

    // Override GET only. Other methods continue to
    // the existing stateful Diary fixture.

    await page.route(
      /\/api\/diary(?:\?.*)?$/,
      route => {
        if (route.request().method() !== 'GET') {
          return route.fallback();
        }

        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            meals: generated
          })
        });
      }
    );

    const start = performance.now();

    await page.reload();

    await expect(
      page.getByText('100 món đã lưu', {
        exact: true
      })
    ).toBeVisible();

    await expect(
      page.getByText('Pizza QA 1', {
        exact: true
      })
    ).toBeVisible();

    await expect(
      page.getByText('Pizza QA 100', {
        exact: true
      })
    ).toBeVisible();

    const elapsed = performance.now() - start;

    console.log(
      `PERF-003: 100 meals rendered = ${elapsed.toFixed(0)} ms`
    );

    expect(elapsed).toBeLessThan(10000);
  }
);
