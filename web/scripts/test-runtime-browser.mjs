import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { chromium, expect } from '@playwright/test';

const origin = 'http://127.0.0.1:3000';
const photo = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aS5kAAAAASUVORK5CYII=',
    'base64',
);

function responseFor(page, path, method) {
    return page.waitForResponse(response => {
        const url = new URL(response.url());
        return url.origin === origin && url.pathname === path && response.request().method() === method;
    });
}

async function register(browser) {
    const context = await browser.newContext({ baseURL: origin, timezoneId: 'UTC' });
    await context.route('**/*', route => new URL(route.request().url()).origin === origin
        ? route.continue()
        : route.abort());
    const page = await context.newPage();
    const email = `runtime-${randomUUID()}@example.invalid`;
    const password = randomUUID();
    await page.goto('/dangki');
    await page.getByPlaceholder('Họ và tên').fill('Runtime QA');
    await page.getByPlaceholder('Email').fill(email);
    await page.getByPlaceholder('Mật khẩu').fill(password);
    const [registration] = await Promise.all([
        responseFor(page, '/api/email-auth', 'POST'),
        page.getByRole('button', { name: 'Tạo tài khoản', exact: true }).click(),
    ]);
    assert.equal(registration.status(), 201);
    const session = (await context.cookies()).find(cookie => cookie.name === 'nutrivn_session');
    assert.ok(session?.httpOnly, 'The browser must hold an HttpOnly session cookie');
    assert.equal(session.sameSite, 'Lax');
    assert.equal(session.domain, '127.0.0.1');
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('button', { name: 'Để sau' }).click();
    return { page, email, password };
}

async function readPage(page, path) {
    const [read] = await Promise.all([
        responseFor(page, '/api/next-diary', 'GET'),
        page.goto(path),
    ]);
    assert.equal(read.status(), 200);
    assert.match(read.headers()['cache-control'], /\bprivate\b.*\bno-store\b/);
    assert.match(read.headers().vary, /\bcookie\b/i);
}

async function signOut(page) {
    const [response] = await Promise.all([
        responseFor(page, '/api/social-auth', 'DELETE'),
        page.getByRole('button', { name: /Đăng xuất/ }).click(),
    ]);
    assert.equal(response.status(), 200);
    assert.ok(!(await page.context().cookies()).some(cookie => cookie.name === 'nutrivn_session'));
}

const health = await fetch(`${origin}/api/health`, { signal: AbortSignal.timeout(5000), redirect: 'error' });
assert.equal(health.status, 200);
assert.equal((await health.json()).mode, 'local-dev-mock', 'Use the isolated mock API for this test');

const browser = await chromium.launch();
try {
    const { page: first, email, password } = await register(browser);
    const [prediction] = await Promise.all([
        responseFor(first, '/api/predict', 'POST'),
        first.getByLabel('Chọn ảnh món ăn từ thư viện').setInputFiles({
            name: 'synthetic-runtime.png', mimeType: 'image/png', buffer: photo,
        }),
    ]);
    assert.equal(prediction.status(), 200);
    assert.equal((await prediction.json()).mon, 'pizza');

    const [save] = await Promise.all([
        responseFor(first, '/api/diary', 'POST'),
        first.getByRole('button', { name: 'LƯU ƯỚC TÍNH VÀO NHẬT KÝ' }).click(),
    ]);
    assert.equal(save.status(), 201);
    await expect(first).toHaveURL(/\/diary$/);

    await readPage(first, '/diary');
    await expect(first.getByText('Pizza', { exact: true })).toBeVisible();
    const category = first.getByRole('combobox');
    const nextCategory = await category.inputValue() === 'lunch' ? 'dinner' : 'lunch';
    const [update] = await Promise.all([
        responseFor(first, '/api/diary', 'PATCH'),
        category.selectOption(nextCategory),
    ]);
    assert.equal(update.status(), 200);
    await readPage(first, '/diary');
    await expect(category).toHaveValue(nextCategory);
    await readPage(first, '/baocao');
    await expect(first.getByText('TB: 540 kcal/ngày')).toBeVisible();

    const { page: second } = await register(browser);
    await readPage(second, '/diary');
    await expect(second.getByText('Chưa có món nào hôm nay')).toBeVisible();
    await readPage(second, '/baocao');
    await expect(second.getByText('Chưa có dữ liệu trong 7 ngày gần nhất')).toBeVisible();

    await readPage(first, '/diary');
    const [remove] = await Promise.all([
        responseFor(first, '/api/diary', 'DELETE'),
        first.getByRole('button', { name: 'Xoá món' }).click(),
    ]);
    assert.equal(remove.status(), 200);
    await readPage(first, '/diary');
    await expect(first.getByText('Chưa có món nào hôm nay')).toBeVisible();
    await readPage(first, '/baocao');
    await expect(first.getByText('Chưa có dữ liệu trong 7 ngày gần nhất')).toBeVisible();

    await Promise.all([signOut(first), signOut(second)]);
    await first.goto('/login');
    await first.getByPlaceholder('Email').fill(email);
    await first.getByPlaceholder('Mật khẩu').fill(password);
    const [login] = await Promise.all([
        responseFor(first, '/api/email-auth', 'POST'),
        first.getByRole('button', { name: 'Đăng nhập', exact: true }).click(),
    ]);
    assert.equal(login.status(), 200);
    await expect(first).toHaveURL(/\/home$/);
    await readPage(first, '/diary');
    await expect(first.getByText('Chưa có món nào hôm nay')).toBeVisible();
    await signOut(first);
    console.log('Runtime browser passed: email auth, scan, diary writes, report reload, and account isolation on the local mock.');
} finally {
    await browser.close();
}
