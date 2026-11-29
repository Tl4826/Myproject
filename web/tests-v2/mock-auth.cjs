
'use strict';

// Playwright UI fixture only.
// Never call production auth or create Neon accounts.
// Does not validate real backend integration or security.

const { randomUUID } = require('node:crypto');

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
  'qa-html-diary@example.com'
]);

const installed = new WeakSet();

async function mockAuth(page) {
  if (installed.has(page)) return;
  installed.add(page);

  let session = null;
  const diaries = new Map();

  const reply = (route, status, body) =>
    route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify(body)
    });

  // Block unspecified API requests.
  await page.route('**/api/**', route =>
    reply(route, 401, { error: 'QA isolated' })
  );

  // Stateful diary mock, isolated by account.
  const handleDiary = async route => {
    if (!session) {
      return reply(route, 401, {
        error: 'Not signed in'
      });
    }

    const userId = session.id;
    if (!diaries.has(userId)) diaries.set(userId, []);

    const meals = diaries.get(userId);
    const request = route.request();
    const method = request.method();

    if (method === 'GET') {
      return reply(route, 200, { meals });
    }

    if (method === 'POST') {
      const payload = request.postDataJSON() || {};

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
        id: randomUUID(),
        time: '12:00'
      };

      meals.push(meal);
      return reply(route, 201, { meal });
    }

    if (method === 'PATCH') {
      const { id, category } = request.postDataJSON() || {};
      const meal = meals.find(
        item => String(item.id) === String(id)
      );

      if (!meal) {
        return reply(route, 404, {
          error: 'Không tìm thấy món ăn'
        });
      }

      meal.category = category;
      return reply(route, 200, { ok: true, meal });
    }

    if (method === 'DELETE') {
      const id = new URL(request.url()).searchParams.get('id');

      if (!id) {
        return reply(route, 400, {
          error: 'Thiếu ID món ăn'
        });
      }

      const index = meals.findIndex(
        item => String(item.id) === String(id)
      );

      if (index < 0) {
        return reply(route, 404, {
          error: 'Không tìm thấy món ăn'
        });
      }

      meals.splice(index, 1);
      return reply(route, 200, { ok: true });
    }

    return reply(route, 405, {
      error: 'Method not allowed'
    });
  };

  // Support both runtime diary read paths.
  await page.route(
    url => ['/api/diary', '/api/next-diary'].includes(url.pathname),
    handleDiary
  );

  // Session verification.
  await page.route('**/api/social-auth', route => {
    const method = route.request().method();

    if (method === 'GET') {
      return session
        ? reply(route, 200, { user: session })
        : reply(route, 401, { error: 'Not signed in' });
    }

    if (method === 'DELETE') {
      session = null;
      return reply(route, 200, { ok: true });
    }

    return reply(route, 405, {
      error: 'Method not allowed'
    });
  });

  // Mock email authentication for approved QA accounts.
  await page.route('**/api/email-auth', route => {
    if (route.request().method() !== 'POST') {
      return reply(route, 405, {
        error: 'Method not allowed'
      });
    }

    const data = route.request().postDataJSON() || {};
    const email = String(data.email || '').trim().toLowerCase();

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

    return reply(route, 200, { user: session });
  });
}

module.exports = { mockAuth };
