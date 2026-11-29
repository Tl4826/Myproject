
'use strict';

// Playwright Functional/UI fixture only.
// Never call production auth or create Neon accounts.
// This fixture does NOT validate real backend integration or security.

const ACCOUNTS = new Set([
  'qa-v2@example.com',
  'ai-qa@example.com',
  'api-ui-qa@example.com',
  'diary-a@example.com',
  'diary-b@example.com',
  'nutrition-qa@example.com',
  'reports-qa@example.com',
  'qa-ui-ux@example.com',
  'qa-data-integrity@example.com',
  'qa-performance@example.com',
  'qa-reliability@example.com',
  'qa-xss-diary@example.com',
  'qa-xss-profile@example.com',
  'qa-html-diary@example.com',
]);

const installed = new WeakSet();

async function mockAuth(page) {
  if (installed.has(page)) return;
  installed.add(page);

  // Isolated state for each Playwright page.
  let session = null;
  const diaries = new Map();
  let nextMealId = 1;

  const reply = (route, status, body) =>
    route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify(body)
    });

  // Block all unspecified API requests by default.
  // Specific routes below override this handler.
  await page.route('**/api/**', route =>
    reply(route, 401, {
      error: 'QA isolated'
    })
  );

  // ====================================================
  // DIARY API - Stateful mock, isolated by account
  // ====================================================

  await page.route(/\/api\/diary(?:\?.*)?$/, async route => {
    if (!session) {
      return reply(route, 401, {
        error: 'Chưa đăng nhập'
      });
    }

    const userId = session.id;
    const method = route.request().method();
    const meals = diaries.get(userId) || [];

    // GET /api/diary
    if (method === 'GET') {
      return reply(route, 200, {
        meals
      });
    }

    // POST /api/diary
    if (method === 'POST') {
      const payload = route.request().postDataJSON() || {};

      if (
        typeof payload.name !== 'string' ||
        !payload.name.trim()
      ) {
        return reply(route, 400, {
          error: 'Tên món ăn không hợp lệ'
        });
      }

      const meal = {
        ...payload,
        id: String(nextMealId++)
      };

      diaries.set(userId, [...meals, meal]);

      return reply(route, 201, {
        meal
      });
    }

    // PATCH /api/diary
    if (method === 'PATCH') {
      const payload = route.request().postDataJSON() || {};
      const { id, category } = payload;

      const exists = meals.some(meal =>
        String(meal.id) === String(id)
      );

      if (!exists) {
        return reply(route, 404, {
          error: 'Không tìm thấy món ăn'
        });
      }

      const updated = meals.map(meal =>
        String(meal.id) === String(id)
          ? { ...meal, category }
          : meal
      );

      diaries.set(userId, updated);

      return reply(route, 200, {
        ok: true
      });
    }

    // DELETE /api/diary?id=...
    if (method === 'DELETE') {
      const url = new URL(route.request().url());
      const id = url.searchParams.get('id');

      if (!id) {
        return reply(route, 400, {
          error: 'Thiếu ID món ăn'
        });
      }

      const remaining = meals.filter(meal =>
        String(meal.id) !== String(id)
      );

      if (remaining.length === meals.length) {
        return reply(route, 404, {
          error: 'Không tìm thấy món ăn'
        });
      }

      diaries.set(userId, remaining);

      return reply(route, 200, {
        ok: true
      });
    }

    return reply(route, 405, {
      error: 'Method not allowed'
    });
  });

  // ====================================================
  // SOCIAL AUTH API - Session simulation
  // ====================================================

  await page.route('**/api/social-auth', route => {
    const method = route.request().method();

    // GET /api/social-auth
    if (method === 'GET') {
      return session
        ? reply(route, 200, { user: session })
        : reply(route, 401, {
            error: 'Not signed in'
          });
    }

    // DELETE /api/social-auth
    if (method === 'DELETE') {
      session = null;

      return reply(route, 200, {
        ok: true
      });
    }

    return reply(route, 405, {
      error: 'Method not allowed'
    });
  });

  // ====================================================
  // EMAIL AUTH API - Approved QA accounts only
  // ====================================================

  await page.route('**/api/email-auth', route => {
    if (route.request().method() !== 'POST') {
      return reply(route, 405, {
        error: 'Method not allowed'
      });
    }

    const data = route.request().postDataJSON() || {};

    const email = String(data.email || '')
      .trim()
      .toLowerCase();

    if (
      data.action !== 'login' ||
      !ACCOUNTS.has(email) ||
      data.password !== 'Test123456'
    ) {
      return reply(route, 401, {
        error: 'Sai email hoặc mật khẩu'
      });
    }

    session = {
      id: email,
      email,
      provider: 'email',
      name: email,
      avatar: null
    };

    return reply(route, 200, {
      user: session
    });
  });
}

module.exports = {
  mockAuth
};
