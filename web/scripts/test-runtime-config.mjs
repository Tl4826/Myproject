import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runtimeBackend } from '../src/lib/runtime-backend.mjs';

const localMock = 'http://127.0.0.1:3001';
const staging = 'https://staging.nutrivn.example';
const production = 'https://nutrivn-myproject.vercel.app';

test('local mock can serve reads and same-origin API calls outside Vercel', () => {
    assert.deepEqual(runtimeBackend({ LOCAL_API_PROXY: localMock }), {
        readOrigin: localMock, proxyOrigin: localMock,
    });
    assert.deepEqual(runtimeBackend({ LOCAL_API_PROXY: localMock, VERCEL: '1' }), {});
});

test('the known production API remains available to the existing read-only check', () => {
    assert.deepEqual(runtimeBackend({ NUTRIVN_BACKEND_ORIGIN: production }), { readOrigin: production });
    assert.deepEqual(runtimeBackend({ NUTRIVN_BACKEND_ORIGIN: staging }), {});
});

test('isolated staging uses one explicitly configured HTTPS origin for reads and writes', () => {
    assert.deepEqual(runtimeBackend({
        NUTRIVN_STAGING_API_ORIGIN: `${staging}/`, NUTRIVN_BACKEND_ORIGIN: production,
    }), { readOrigin: staging, proxyOrigin: staging });

    for (const invalid of [production, 'https://nutrivn-main.vercel.app', localMock, `${staging}/api`]) {
        assert.deepEqual(runtimeBackend({
            NUTRIVN_STAGING_API_ORIGIN: invalid, NUTRIVN_BACKEND_ORIGIN: production,
        }), {});
    }
});

test('cloudflare hosting uses the fixed Render auth/diary origin', () => {
    assert.deepEqual(runtimeBackend({ NUTRIVN_HOSTING: 'cloudflare' }), {
        readOrigin: 'https://nutrivn-auth-api.onrender.com',
    });
});
