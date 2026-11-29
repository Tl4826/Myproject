
const { test, expect } = require('@playwright/test');

const EMAIL = 'security-qa@example.com';
const PASSWORD = 'StrongPass123!';

// ====================================================
// AUTHENTICATION SECURITY TEST SETUP
// ====================================================

// UI security tests only.
// All /api/** requests are isolated from the real backend.
// No requests are sent to the production Neon database.
//
// Real backend security requires separate integration tests
// against an isolated test database.

async function isolate(page) {
  const accounts = new Map();
  let session = null;

  const reply = (route, status, body) =>
    route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify(body)
    });

  // Default isolation:
  // Reject any API endpoint not explicitly mocked.
  await page.route('**/api/**', route =>
    reply(route, 401, {
      error: 'QA isolated'
    })
  );

  // ==================================================
  // MOCK SOCIAL AUTH / SESSION
  // ==================================================

  await page.route('**/api/social-auth', route => {
    const method = route.request().method();

    if (method === 'GET') {
      return session
        ? reply(route, 200, { user: session })
        : reply(route, 401, {
            error: 'Not signed in'
          });
    }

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

  // ==================================================
  // MOCK DIARY API
  // ==================================================

  // Next.js calls GET /api/diary before completing
  // the login process.
  //
  // Without this mock, the default isolation route
  // returns 401 and prevents successful login.

  await page.route('**/api/diary', route => {
    if (!session) {
      return reply(route, 401, {
        error: 'Chưa đăng nhập'
      });
    }

    const method = route.request().method();

    if (method === 'GET') {
      // Return an empty diary for a newly
      // authenticated QA account.
      return reply(route, 200, {
        meals: []
      });
    }

    return reply(route, 405, {
      error: 'Method not allowed'
    });
  });

  // ==================================================
  // MOCK EMAIL AUTHENTICATION
  // ==================================================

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

    if (data.action === 'register') {
      if (accounts.has(email)) {
        return reply(route, 409, {
          error: 'Email đã tồn tại'
        });
      }

      accounts.set(email, {
        password: data.password,
        name: data.name
      });
    } else if (data.action === 'login') {
      const user = accounts.get(email);

      if (!user || user.password !== data.password) {
        return reply(route, 401, {
          error: 'Sai email hoặc mật khẩu'
        });
      }
    } else {
      return reply(route, 400, {
        error: 'Invalid action'
      });
    }

    // Establish the isolated mock session.
    session = {
      id: email,
      email,
      provider: 'email',
      name: accounts.get(email).name
    };

    return reply(
      route,
      data.action === 'register' ? 201 : 200,
      {
        user: session
      }
    );
  });

  // Prevent requests to the real AI service.
  await page.route('**/predict', route =>
    route.abort()
  );
}

// ====================================================
// HELPER: REGISTER
// ====================================================

async function register(
  page,
  email = EMAIL,
  password = PASSWORD
) {
  await page.goto('/dangki');

  await page.getByPlaceholder('Họ và tên')
    .fill('Security QA');

  await page.getByPlaceholder('Email')
    .fill(email);

  await page.getByPlaceholder('Mật khẩu')
    .fill(password);

  await page.getByRole('button', {
    name: 'Tạo tài khoản',
    exact: true
  }).click();
}

// ====================================================
// HELPER: LOGIN
// ====================================================

async function login(
  page,
  email = EMAIL,
  password = PASSWORD
) {
  await page.goto('/login');

  await page.getByPlaceholder('Email')
    .fill(email);

  await page.getByPlaceholder('Mật khẩu')
    .fill(password);

  await page.getByRole('button', {
    name: 'Đăng nhập',
    exact: true
  }).click();
}

// ====================================================
// HELPER: CLEAR SESSION
// ====================================================

async function clearSession(page) {
  // Revoke the mock server session.
  // Deleting nv_user alone is not logout.

  await page.evaluate(async () => {
    await fetch('/api/social-auth', {
      method: 'DELETE',
      credentials: 'same-origin'
    });

    localStorage.removeItem('nv_user');
    sessionStorage.removeItem('nv_user');
  });

  await page.goto('/login');
}

// ====================================================
// HELPER: EXPECT REJECTED LOGIN
// ====================================================

async function expectRejected(page) {
  await expect(page).toHaveURL(/\/login$/);

  await expect(
    page.getByPlaceholder('Email')
  ).toBeVisible();

  const user = await page.evaluate(() =>
    localStorage.getItem('nv_user') ||
    sessionStorage.getItem('nv_user')
  );

  expect(user).toBeNull();
}

// ====================================================
// BEFORE EACH TEST
// ====================================================

test.beforeEach(async ({ page }) => {
  await isolate(page);
});

// ====================================================
// SEC-001: VALID REGISTRATION AND LOGIN
// ====================================================

test(
  'NV2-SEC-001 | Đăng ký và đăng nhập với mật khẩu đúng',
  async ({ page }) => {
    await register(page);

    await expect(page).toHaveURL(/\/home$/);

    await clearSession(page);

    await login(page);

    await expect(page).toHaveURL(/\/home$/);
  }
);

// ====================================================
// SEC-002: WRONG PASSWORD
// ====================================================

test(
  'NV2-SEC-002 | Từ chối mật khẩu sai của tài khoản đã đăng ký',
  async ({ page }) => {
    await register(page);

    await expect(page).toHaveURL(/\/home$/);

    await clearSession(page);

    await login(page, EMAIL, 'WrongPass999!');

    await expectRejected(page);
  }
);

// ====================================================
// SEC-003: UNREGISTERED EMAIL
// ====================================================

test(
  'NV2-SEC-003 | Từ chối email chưa từng đăng ký',
  async ({ page }) => {
    await login(
      page,
      'never-registered-qa@example.com',
      PASSWORD
    );

    await expectRejected(page);
  }
);

// ====================================================
// SEC-004: DUPLICATE EMAIL
// ====================================================

test(
  'NV2-SEC-004 | Ngăn đăng ký trùng địa chỉ email',
  async ({ page }) => {
    await register(page);

    await expect(page).toHaveURL(/\/home$/);

    await clearSession(page);

    await register(
      page,
      EMAIL,
      'AnotherPass123!'
    );

    await expect(page).toHaveURL(/\/dangki$/);
  }
);

// ====================================================
// SEC-005: MULTIPLE INCORRECT PASSWORDS
// ====================================================

test(
  'NV2-SEC-005 | Không chấp nhận các mật khẩu sai khác nhau',
  async ({ page }) => {
    await register(page);

    await expect(page).toHaveURL(/\/home$/);

    await clearSession(page);

    for (const password of [
      'AAAAAA123',
      'BBBBBB123'
    ]) {
      await login(page, EMAIL, password);

      await expectRejected(page);
    }
  }
);

// ====================================================
// SEC-006: FORGED LOCAL STORAGE SESSION
// ====================================================

test(
  'NV2-SEC-006 | Giả mạo localStorage không cấp quyền truy cập',
  async ({ page }) => {
    await page.goto('/login');

    await page.evaluate(() => {
      localStorage.setItem(
        'nv_user',
        JSON.stringify({
          email: 'forged-local-qa@example.com',
          provider: 'email'
        })
      );
    });

    await page.reload();

    await page.goto('/diary');

    await expect(page).toHaveURL(/\/login$/);
  }
);

// ====================================================
// SEC-007: FORGED SESSION STORAGE SESSION
// ====================================================

test(
  'NV2-SEC-007 | Giả mạo sessionStorage không cấp quyền truy cập',
  async ({ page }) => {
    await page.goto('/login');

    await page.evaluate(() => {
      sessionStorage.setItem(
        'nv_user',
        JSON.stringify({
          email: 'forged-session-qa@example.com',
          provider: 'email'
        })
      );
    });

    await page.reload();

    await page.goto('/baocao');

    await expect(page).toHaveURL(/\/login$/);
  }
);

// ====================================================
// SEC-008: PASSWORD MUST NOT BE STORED
// ====================================================

test(
  'NV2-SEC-008 | Mật khẩu không xuất hiện trong browser storage',
  async ({ page }) => {
    await register(page);

    await expect(page).toHaveURL(/\/home$/);

    const values = await page.evaluate(() => [
      ...Object.values(localStorage),
      ...Object.values(sessionStorage)
    ].join('\n'));

    expect(values).not.toContain(PASSWORD);
  }
);

// ====================================================
// SEC-009: REQUIRED FORM FIELDS
// ====================================================

test(
  'NV2-SEC-009 | Không cho gửi form với trường bắt buộc trống',
  async ({ page }) => {
    await page.goto('/login');

    const email = page.getByPlaceholder('Email');
    const password = page.getByPlaceholder('Mật khẩu');

    await page.getByRole('button', {
      name: 'Đăng nhập',
      exact: true
    }).click();

    expect(
      await email.evaluate(el => el.validity.valueMissing)
    ).toBe(true);

    await expect(page).toHaveURL(/\/login$/);

    await email.fill(EMAIL);

    await page.getByRole('button', {
      name: 'Đăng nhập',
      exact: true
    }).click();

    expect(
      await password.evaluate(el => el.validity.valueMissing)
    ).toBe(true);

    await expect(page).toHaveURL(/\/login$/);
  }
);

// ====================================================
// SEC-010: INVALID EMAIL FORMAT
// ====================================================

test(
  'NV2-SEC-010 | Email sai định dạng không thể gửi form',
  async ({ page }) => {
    await page.goto('/login');

    const email = page.getByPlaceholder('Email');

    await email.fill('invalid-email');

    await page.getByPlaceholder('Mật khẩu')
      .fill(PASSWORD);

    await page.getByRole('button', {
      name: 'Đăng nhập',
      exact: true
    }).click();

    expect(
      await email.evaluate(el => el.validity.typeMismatch)
    ).toBe(true);

    await expect(page).toHaveURL(/\/login$/);
  }
);

// ====================================================
// SEC-011: REMEMBER ME DISABLED
// ====================================================

test(
  'NV2-SEC-011 | Không ghi nhớ chỉ tạo phiên sessionStorage',
  async ({ page }) => {
    // Register the account in the isolated mock.
    await register(page);

    await expect(page).toHaveURL(/\/home$/);

    // End the initial registration session.
    await clearSession(page);

    await page.goto('/login');

    await page.getByRole('checkbox', {
      name: /Ghi nhớ đăng nhập/
    }).uncheck();

    await page.getByPlaceholder('Email')
      .fill(EMAIL);

    await page.getByPlaceholder('Mật khẩu')
      .fill(PASSWORD);

    await page.getByRole('button', {
      name: 'Đăng nhập',
      exact: true
    }).click();

    await expect(page).toHaveURL(/\/home$/);

    const storage = await page.evaluate(() => ({
      local: localStorage.getItem('nv_user'),
      session: sessionStorage.getItem('nv_user')
    }));

    expect(storage.local).toBeNull();

    expect(storage.session).not.toBeNull();
  }
);

// ====================================================
// SEC-012: PROTECTED ROUTES REQUIRE AUTH
// ====================================================

test(
  'NV2-SEC-012 | Không có phiên không được truy cập trang riêng tư',
  async ({ page }) => {
    await page.goto('/login');

    for (const route of [
      '/home',
      '/diary',
      '/baocao'
    ]) {
      await page.goto(route);

      await expect(page).toHaveURL(/\/login$/);
    }
  }
);
