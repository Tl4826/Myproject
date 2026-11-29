
const { test, expect } = require('@playwright/test');
const { mockAuth } = require('../tests-v2/mock-auth.cjs');

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aS5kAAAAASUVORK5CYII=',
  'base64'
);

const EMAIL = 'qa-data-integrity@example.com';
const PREDICT_PATTERN = '**/predict';
const DIARY_PATTERN = /\/api\/diary(?:\?.*)?$/;

// ====================================================
// HELPERS
// ====================================================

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

async function addDish(page, name = 'pizza', known = true) {
  // Replace only the AI prediction response.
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
    name: known
      ? 'LƯU ƯỚC TÍNH VÀO NHẬT KÝ'
      : 'LƯU TÊN MÓN VÀO NHẬT KÝ',
    exact: true
  }).click();

  await expect(page).toHaveURL(/\/diary$/);
}

async function expectCount(page, count) {
  await expect(
    page.getByText(`${count} món đã lưu`, {
      exact: true
    })
  ).toBeVisible();
}

// Read from the isolated, stateful Next.js Diary API.
async function getMeals(page) {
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
  expect(Array.isArray(result.data.meals)).toBe(true);

  return result.data.meals;
}

// Simulate corrupted or unusual data returned by
// the Diary API. Does not modify the production DB.
//
// The injected GET response remains active after
// reload, allowing the UI to be tested consistently.
//
// This tests frontend handling, not backend persistence.
async function injectFirstMeal(page, changes) {
  const meals = await getMeals(page);

  if (!meals.length) {
    throw new Error(
      'Không tìm thấy món ăn để kiểm thử'
    );
  }

  const injected = meals.map((meal, index) =>
    index === 0
      ? { ...meal, ...changes }
      : { ...meal }
  );

  await page.route(DIARY_PATTERN, route => {
    if (route.request().method() !== 'GET') {
      return route.fallback();
    }

    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        meals: injected
      })
    });
  });

  await page.reload();
}

// ====================================================
// DATA INTEGRITY TEST SETUP
// ====================================================

test.beforeEach(async ({ page }) => {
  // Mock Authentication and Diary API.
  // Never access real production authentication/Neon.
  await mockAuth(page);

  // Prediction must be configured explicitly.
  await page.route(PREDICT_PATTERN, route =>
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
// DATA-001: Repeated addition of the same food
// ====================================================

test(
  'NV2-DATA-001 | Thêm cùng một món liên tiếp không mất bản ghi',
  async ({ page }) => {
    await addDish(page, 'pizza');
    await addDish(page, 'pizza');

    await expectCount(page, 2);

    const meals = await getMeals(page);

    expect(meals).toHaveLength(2);

    expect(
      new Set(
        meals.map(m => String(m.id))
      ).size
    ).toBe(2);

    expect(
      meals.every(m =>
        String(m.name).toLowerCase() === 'pizza'
      )
    ).toBe(true);
  }
);

// ====================================================
// DATA-002: Delete only the selected meal
// ====================================================

test(
  'NV2-DATA-002 | Xóa một món không xóa nhầm bản ghi khác',
  async ({ page }) => {
    await addDish(page, 'pizza');
    await addDish(page, 'sushi');

    await expectCount(page, 2);

    const before = await getMeals(page);

    const beforeIds = before.map(
      m => String(m.id)
    );

    await page.getByRole('button', {
      name: 'Xoá món',
      exact: true
    }).first().click();

    await expectCount(page, 1);

    const after = await getMeals(page);

    expect(after).toHaveLength(1);

    expect(beforeIds).toContain(
      String(after[0].id)
    );

    await page.reload();

    await expectCount(page, 1);

    const reloaded = await getMeals(page);

    expect(reloaded).toHaveLength(1);

    expect(
      String(reloaded[0].id)
    ).toBe(String(after[0].id));
  }
);

// ====================================================
// DATA-003: Unknown nutrition must not inflate total
// ====================================================

test(
  'NV2-DATA-003 | Tổng calories bỏ qua món thiếu dữ liệu',
  async ({ page }) => {
    await addDish(page, 'pizza');
    await addDish(page, 'sushi');
    await addDish(page, 'unknown_qa_food', false);

    await expectCount(page, 3);

    const meals = await getMeals(page);

    expect(meals).toHaveLength(3);

    const total = meals.reduce(
      (sum, meal) =>
        sum + (
          Number.isFinite(meal.calories)
            ? meal.calories
            : 0
        ),
      0
    );

    expect(total).toBe(890);

    // Default daily target: 1600 kcal.
    // 1600 - (540 + 350) = 710 kcal.
    await expect(
      page.getByText(/còn 710 kcal/i)
    ).toBeVisible();

    await expect(
      page.getByText(
        /1 món chưa có dữ liệu dinh dưỡng/i
      )
    ).toBeVisible();
  }
);

// ====================================================
// DATA-004: Preserve decimal nutrition values
// ====================================================

test(
  'NV2-DATA-004 | Calories thập phân không bị mất khi reload',
  async ({ page }) => {
    await addDish(page, 'pizza');

    // Simulate a Diary GET response containing
    // decimal values. Keep it across page reloads.
    await injectFirstMeal(page, {
      calories: 125.5,
      protein: 12.25,
      carbs: 18.5,
      fat: 4.75
    });

    await expectCount(page, 1);

    const meals = await getMeals(page);

    expect(meals[0].calories).toBe(125.5);
    expect(meals[0].protein).toBe(12.25);
    expect(meals[0].carbs).toBe(18.5);
    expect(meals[0].fat).toBe(4.75);

    // Verify the frontend displays the supplied value.
    await expect(
      page.getByText('125.5 kcal', {
        exact: true
      })
    ).toBeVisible();
  }
);

// ====================================================
// DATA-005: Negative calories must not inflate budget
// ====================================================

test(
  'NV2-DATA-005 | Calories âm không làm tăng năng lượng còn lại',
  async ({ page }) => {
    await addDish(page, 'pizza');

    // Inject negative values through the API response.
    // This intentionally tests unexpected/corrupt data.
    await injectFirstMeal(page, {
      calories: -100,
      protein: -5
    });

    await expectCount(page, 1);

    const body = await page.locator('body').innerText();

    const match = body.match(
      /còn\s+([\d.,]+)\s*kcal/i
    );

    expect(
      match,
      'Không tìm thấy chỉ số calories còn lại'
    ).not.toBeNull();

    const remaining = Number(
      match[1].replace(',', '.')
    );

    expect(Number.isFinite(remaining)).toBe(true);

    // Negative calories must not increase
    // the remaining daily calorie allowance.
    expect(remaining).toBeLessThanOrEqual(1600);
  }
);

// ====================================================
// DATA-006: Consistency after three reloads
// ====================================================

test(
  'NV2-DATA-006 | Dữ liệu nhật ký nhất quán qua nhiều lần reload',
  async ({ page }) => {
    await addDish(page, 'pizza');
    await addDish(page, 'sushi');

    await expectCount(page, 2);

    const before = await getMeals(page);

    expect(before).toHaveLength(2);

    expect(
      new Set(
        before.map(m => String(m.id))
      ).size
    ).toBe(2);

    const pizza = before.find(
      m => String(m.name).toLowerCase() === 'pizza'
    );

    expect(
      pizza,
      'Không tìm thấy Pizza trong dữ liệu'
    ).toBeDefined();

    const next = pizza.category === 'breakfast'
      ? 'dinner'
      : 'breakfast';

    // Identify the category selector by Pizza,
    // not by the position of the meal in the list.
    const pizzaCategory = page
      .locator('div.p-3.bg-slate-50')
      .filter({
        has: page.getByText('Pizza', {
          exact: true
        })
      })
      .locator('select');

    await expect(pizzaCategory).toHaveCount(1);

    await pizzaCategory.selectOption(next);

    await expect(pizzaCategory).toHaveValue(next);

    // Wait until the stateful Diary API reflects PATCH.
    await expect.poll(async () => {
      const meals = await getMeals(page);

      return meals.find(
        m => String(m.id) === String(pizza.id)
      )?.category;
    }).toBe(next);

    // Snapshot of the mock API state after update.
    const snapshot = await getMeals(page);

    // Check persistence across three page reloads.
    for (let i = 0; i < 3; i++) {
      await page.reload();

      await expectCount(page, 2);

      const actual = await getMeals(page);

      expect(actual).toEqual(snapshot);

      await expect(
        page
          .locator('div.p-3.bg-slate-50')
          .filter({
            has: page.getByText('Pizza', {
              exact: true
            })
          })
          .locator('select')
      ).toHaveValue(next);
    }

    console.log(
      'DATA-006: Pizza giữ nguyên category sau 3 lần reload'
    );
  }
);
