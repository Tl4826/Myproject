
const { test, expect } = require('@playwright/test');

const EMAIL = 'qa-reliability@example.com';
const PASSWORD = 'Test123456';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aS5kAAAAASUVORK5CYII=',
  'base64'
);

test('NV2-REL-004 | Retest double-submit after PR #81', async ({ page }) => {
  let session = null;
  let postCount = 0;
  const meals = [];

  const reply = (route, status, body) =>
    route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify(body)
    });

  // Không gửi request tới API/database thật.
  await page.route('**/api/**', async route => {
    const req = route.request();
    const url = new URL(req.url());
    const method = req.method();

    if (url.pathname === '/api/email-auth') {
      if (method !== 'POST') {
        return reply(route, 405, { error: 'Method not allowed' });
      }

      const data = req.postDataJSON();

      if (
        data.action !== 'login' ||
        data.email !== EMAIL ||
        data.password !== PASSWORD
      ) {
        return reply(route, 401, { error: 'Invalid credentials' });
      }

      session = {
        id: EMAIL,
        email: EMAIL,
        name: 'Reliability QA',
        provider: 'email'
      };

      return reply(route, 200, { user: session });
    }

    if (url.pathname === '/api/social-auth') {
      if (method === 'GET') {
        return session
          ? reply(route, 200, { user: session })
          : reply(route, 401, { error: 'Not signed in' });
      }

      if (method === 'DELETE') {
        session = null;
        return reply(route, 200, { ok: true });
      }

      return reply(route, 405, { error: 'Method not allowed' });
    }

    if (
      url.pathname === '/api/diary' ||
      url.pathname === '/api/next-diary'
    ) {
      if (!session) {
        return reply(route, 401, { error: 'Not signed in' });
      }

      if (method === 'GET') {
        return reply(route, 200, { meals });
      }

      if (method === 'POST') {
        postCount++;

        // Giữ request đang xử lý để kiểm tra chống nhấp đúp.
        await new Promise(resolve => setTimeout(resolve, 300));

        const data = req.postDataJSON();
        const meal = {
          ...data,
          id: `qa-meal-${postCount}`,
          time: '12:00'
        };

        meals.push(meal);

        return reply(route, 201, { meal });
      }

      return reply(route, 405, { error: 'Method not allowed' });
    }

    return reply(route, 401, { error: 'QA isolated' });
  });

  // Giả lập AI nhận diện món ăn.
  await page.route('**/predict', route =>
    reply(route, 200, {
      mon: 'pizza',
      do_tin_cay: 0.92,
      chac_chan: true,
      top3: [{ mon: 'pizza', do_tin_cay: 0.92 }]
    })
  );

  // 1. Đăng nhập bằng Mock Authentication.
  await page.goto('/login');

  await page.getByPlaceholder('Email').fill(EMAIL);
  await page.getByPlaceholder('Mật khẩu').fill(PASSWORD);

  await page.getByRole('button', {
    name: 'Đăng nhập',
    exact: true
  }).click();

  await expect(page).toHaveURL(/\/home$/);

  // 2. Đóng Onboarding Modal nếu xuất hiện.
  const skip = page.getByRole('button', { name: 'Để sau' });

  if (await skip.isVisible()) {
    await skip.click();
  }

  // 3. Upload ảnh để AI nhận diện.
  await page.getByLabel(
    'Chọn ảnh món ăn từ thư viện'
  ).setInputFiles({
    name: 'food.png',
    mimeType: 'image/png',
    buffer: PNG
  });

  // 4. Nhấn đúp nút lưu món ăn.
  const saveButton = page.getByRole('button', {
    name: /LƯU.*NHẬT KÝ/i
  });

  await expect(saveButton).toBeVisible();

  await saveButton.dblclick();

  // 5. Kiểm tra trang nhật ký.
  await expect(page).toHaveURL(/\/diary$/);

  // 6. Kiểm tra request và số bản ghi.
  expect(
    postCount,
    'Double-click đã gửi nhiều hơn một POST /api/diary'
  ).toBe(1);

  expect(
    meals.length,
    'Double-click đã tạo nhiều hơn một bản ghi'
  ).toBe(1);

  expect(meals[0].name.toLowerCase()).toBe('pizza');

  console.log('REL-004 Retest Results:', {
    postCount,
    mealCount: meals.length,
    result: 'PASSED'
  });
});

