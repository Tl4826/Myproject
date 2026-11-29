
const { test, expect } = require('@playwright/test');
const { mockAuth } = require('../tests-v2/mock-auth.cjs');

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aS5kAAAAASUVORK5CYII=',
  'base64'
);

const PREDICT_PATTERN = '**/predict';

// ====================================================
// SECURITY TEST SETUP
// ====================================================

test.beforeEach(async ({ page }) => {
  // Isolate authentication and diary data.
  // Does not access production Neon database.
  await mockAuth(page);

  // Do not contact the real AI prediction API.
  await page.route(PREDICT_PATTERN, route =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: '{"error":"QA mock required"}'
    })
  );
});

// ====================================================
// HELPERS
// ====================================================

// Allow tests to keep the onboarding modal open.
async function login(page, email, options = {}) {
  const { skipOnboarding = true } = options;

  await page.goto('/login');

  await page.getByPlaceholder('Email').fill(email);
  await page.getByPlaceholder('Mật khẩu').fill('Test123456');

  await page.getByRole('button', {
    name: 'Đăng nhập',
    exact: true
  }).click();

  await expect(page).toHaveURL(/\/home$/);

  // Only close onboarding when the test does not need it.
  if (skipOnboarding) {
    const skip = page.getByRole('button', {
      name: 'Để sau'
    });

    if (await skip.isVisible()) {
      await skip.click();
    }
  }
}

async function readDiary(page) {
  const result = await page.evaluate(async () => {
    const response = await fetch('/api/diary', {
      method: 'GET',
      credentials: 'same-origin'
    });

    return {
      status: response.status,
      data: await response.json()
    };
  });

  expect(result.status).toBe(200);

  expect(
    Array.isArray(result.data.meals)
  ).toBe(true);

  return result.data.meals;
}

async function saveDish(page, name) {
  await page.unroute(PREDICT_PATTERN);

  await page.route(PREDICT_PATTERN, route =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        mon: name,
        do_tin_cay: 0.92,
        chac_chan: true,
        top3: [
          {
            mon: name,
            do_tin_cay: 0.92
          }
        ]
      })
    })
  );

  await page.goto('/home');

  await page.getByLabel(
    'Chọn ảnh món ăn từ thư viện'
  ).setInputFiles({
    name: 'food.png',
    mimeType: 'image/png',
    buffer: PNG
  });

  await page.getByRole('button', {
    name: 'LƯU TÊN MÓN VÀO NHẬT KÝ',
    exact: true
  }).click();

  await expect(page).toHaveURL(/\/diary$/);

  // Verify the untrusted payload actually reaches
  // the stateful Diary API.
  const meals = await readDiary(page);

  expect(
    meals.some(meal => meal.name === name),
    'Payload không được lưu vào Diary API'
  ).toBe(true);
}

// ====================================================
// SEC-019: XSS in meal name
// ====================================================

test(
  'NV2-SEC-019 | XSS trong tên món ăn',
  async ({ page }) => {
    const payload =
      '<img src=x onerror="window.qaXss=1">';

    // Set marker before introducing untrusted data.
    await page.goto('/login');

    await page.evaluate(() => {
      delete window.qaXss;
    });

    await login(page, 'qa-xss-diary@example.com');

    await saveDish(page, payload);

    // Payload must be displayed as text.
    await expect(
      page.getByText(payload, { exact: true })
    ).toBeVisible();

    // It must not become an executable HTML element.
    await expect(
      page.locator('img[onerror]')
    ).toHaveCount(0);

    // Its script must not execute.
    expect(
      await page.evaluate(() => window.qaXss)
    ).toBeUndefined();
  }
);

// ====================================================
// SEC-020: XSS in profile information
// ====================================================

test(
  'NV2-SEC-020 | XSS trong thông tin hồ sơ',
  async ({ page }) => {
    const payload =
      '<img src=x onerror="window.__qaProfileXss=1">';

    const email = 'qa-xss-profile@example.com';

    // Keep OnboardModal open for profile testing.
    await login(page, email, {
      skipOnboarding: false
    });

    const form = page.locator('form').filter({
      has: page.getByRole('heading', {
        name: 'Chào mừng đến NutriVN!'
      })
    });

    await expect(form).toBeVisible();

    // Inject XSS payload into the name field.
    await form.getByPlaceholder('Nguyễn Văn A')
      .fill(payload);

    await form.getByPlaceholder('20', {
      exact: true
    }).fill('23');

    await form.getByPlaceholder('170', {
      exact: true
    }).fill('170');

    await form.getByPlaceholder('65', {
      exact: true
    }).fill('65');

    // Save profile using the real frontend form.
    await form.getByRole('button', {
      name: 'LƯU & BẮT ĐẦU'
    }).click();

    await expect(form).toHaveCount(0);

    // Verify the submitted profile data was stored.
    // Keep this assertion to detect broken test setup.
    const saved = await page.evaluate(email => {
      const raw = localStorage.getItem(
        'nv_profile:' + email
      );

      return raw ? JSON.parse(raw) : null;
    }, email);

    expect(
      saved,
      'Không tìm thấy hồ sơ sau khi lưu'
    ).not.toBeNull();

    expect(saved.name).toBe(payload);

    // The injected JavaScript must not execute.
    expect(
      await page.evaluate(() => window.__qaProfileXss)
    ).toBeUndefined();

    // The payload must not become an HTML element.
    await expect(
      page.locator('img[onerror]')
    ).toHaveCount(0);
  }
);

// ====================================================
// SEC-021: HTML injection in meal name
// ====================================================

test(
  'NV2-SEC-021 | HTML Injection trong tên món ăn',
  async ({ page }) => {
    const payload =
      '<strong data-qa-injection="true">QAHTMLMARKER</strong>';

    await login(page, 'qa-html-diary@example.com');

    await saveDish(page, payload);

    // HTML must be displayed as plain text.
    await expect(
      page.getByText(payload, { exact: true })
    ).toBeVisible();

    // The injected HTML tag must not exist in the DOM.
    await expect(
      page.locator('[data-qa-injection="true"]')
    ).toHaveCount(0);
  }
);
