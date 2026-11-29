
const { test, expect } = require('@playwright/test');
const { mockAuth } = require('../tests-v2/mock-auth.cjs');

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aS5kAAAAASUVORK5CYII=',
  'base64'
);

const EMAIL = 'qa-reliability@example.com';
const API_PATTERN = '**/predict';

// ====================================================
// TEST HELPERS
// ====================================================

function validPrediction(name = 'pizza') {
  return {
    mon: name,
    do_tin_cay: 0.92,
    chac_chan: true,
    top3: [
      {
        mon: name,
        do_tin_cay: 0.92
      }
    ]
  };
}

async function login(page) {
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
}

async function uploadImage(page) {
  await page.getByLabel(
    'Chọn ảnh món ăn từ thư viện'
  ).setInputFiles({
    name: 'food.png',
    mimeType: 'image/png',
    buffer: PNG
  });
}

async function mockPrediction(page, options = {}) {
  await page.unroute(API_PATTERN);

  await page.route(API_PATTERN, async route => {
    if (options.delay) {
      await new Promise(resolve =>
        setTimeout(resolve, options.delay)
      );
    }

    if (options.abort) {
      await route.abort('failed');
      return;
    }

    await route.fulfill({
      status: options.status ?? 200,
      contentType: 'application/json',
      body: options.body ??
        JSON.stringify(validPrediction())
    });
  });
}

// Read meals from the Next.js Diary API.
// The request is handled by the isolated QA fixture.
async function readMeals(page) {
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

  expect(
    result.status,
    'Diary API phải trả HTTP 200'
  ).toBe(200);

  expect(
    Array.isArray(result.data.meals),
    'Diary API phải trả về mảng meals'
  ).toBe(true);

  return result.data.meals;
}

const saveButton = page =>
  page.getByRole('button', {
    name: 'LƯU ƯỚC TÍNH VÀO NHẬT KÝ',
    exact: true
  });

// ====================================================
// RELIABILITY TEST SETUP
// ====================================================

test.beforeEach(async ({ page }) => {
  // Isolated Authentication and Diary API.
  // No production backend or Neon writes.
  await mockAuth(page);

  // Prediction must be explicitly mocked per test.
  await page.route(API_PATTERN, route =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({
        error: 'Mock required'
      })
    })
  );

  await login(page);
});

// ====================================================
// REL-001: Slow prediction API
// ====================================================

test(
  'NV2-REL-001 | Xử lý API nhận diện phản hồi chậm',
  async ({ page }) => {
    await mockPrediction(page, {
      delay: 1500
    });

    await uploadImage(page);

    // No result before prediction completes.
    await expect(saveButton(page)).toHaveCount(0);

    // Result becomes available after API responds.
    await expect(saveButton(page)).toBeVisible();

    expect(await readMeals(page)).toHaveLength(0);
  }
);

// ====================================================
// REL-002: Prediction HTTP 500
// ====================================================

test(
  'NV2-REL-002 | Xử lý API trả lỗi HTTP 500',
  async ({ page }) => {
    await mockPrediction(page, {
      status: 500,
      body: '{"error":"Internal Server Error"}'
    });

    await uploadImage(page);

    await expect(
      page.getByText(/Không thể nhận diện ảnh/i)
    ).toBeVisible();

    await expect(saveButton(page)).toHaveCount(0);

    expect(await readMeals(page)).toHaveLength(0);
  }
);

// ====================================================
// REL-003: Recover after network failure
// ====================================================

test(
  'NV2-REL-003 | Phục hồi sau khi mất kết nối API',
  async ({ page }) => {
    // Simulate a connection failure.
    await mockPrediction(page, {
      abort: true
    });

    await uploadImage(page);

    await expect(
      page.getByText(/Không thể nhận diện ảnh/i)
    ).toBeVisible();

    await expect(saveButton(page)).toHaveCount(0);

    expect(await readMeals(page)).toHaveLength(0);

    // Restore successful response.
    await mockPrediction(page);

    await uploadImage(page);

    await expect(saveButton(page)).toBeVisible();

    await saveButton(page).click();

    await expect(page).toHaveURL(/\/diary$/);

    expect(await readMeals(page)).toHaveLength(1);
  }
);

// ====================================================
// REL-004: Prevent duplicate saves
// ====================================================

test(
  'NV2-REL-004 | Nhấn lưu liên tiếp không tạo bản ghi trùng',
  async ({ page }) => {
    await mockPrediction(page);

    await uploadImage(page);

    await expect(saveButton(page)).toBeVisible();

    // Record all POST /api/diary requests.
    const diaryPosts = [];

    page.on('request', request => {
      if (
        request.method() === 'POST' &&
        /\/api\/diary(?:\?.*)?$/.test(request.url())
      ) {
        diaryPosts.push(request.url());
      }
    });

    // Preserve the original double-click scenario.
    // Do not alter the application or mock behavior.
    await saveButton(page).dblclick();

    await expect(page).toHaveURL(/\/diary$/);

    const meals = await readMeals(page);

    // Diagnostic output only.
    console.log(
      `REL-004: POST /api/diary requests = ${diaryPosts.length}`
    );

    console.log(
      `REL-004: Diary records = ${meals.length}`
    );

    // A single prediction should create only one record.
    expect(
      meals.length,
      'Nhấn lưu hai lần đã tạo bản ghi trùng'
    ).toBe(1);

    // IDs must remain unique.
    expect(
      new Set(
        meals.map(meal => String(meal.id))
      ).size
    ).toBe(meals.length);
  }
);

// ====================================================
// REL-005: Malformed prediction response
// ====================================================

test(
  'NV2-REL-005 | Từ chối response API sai cấu trúc',
  async ({ page }) => {
    await mockPrediction(page, {
      body: JSON.stringify({
        mon: null,
        do_tin_cay: 0.92,
        chac_chan: true,
        top3: []
      })
    });

    await uploadImage(page);

    await expect(
      page.getByText(/Không thể nhận diện ảnh/i)
    ).toBeVisible();

    await expect(saveButton(page)).toHaveCount(0);

    expect(await readMeals(page)).toHaveLength(0);
  }
);
