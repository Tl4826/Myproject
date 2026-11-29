import assert from 'node:assert/strict';
import { test } from 'node:test';
import { predictFood100 } from '../src/lib/food100-client.mjs';

test('a startup 503 shows warming and sends the selected photo only when ready', async context => {
    const requests = [];
    const states = [];
    const photo = new FormData();
    photo.append('file', new Blob(['test'], {type:'image/jpeg'}), 'food.jpg');
    context.mock.method(globalThis, 'fetch', async (url, options) => {
        requests.push(url);
        if (requests.length === 1) return Response.json({}, {status:503});
        if (url.endsWith('/health')) return Response.json({ok:true});
        assert.equal(options.body, photo);
        return Response.json({mon:'pizza'});
    });
    const result = await predictFood100('/api', photo, new AbortController().signal,
        () => states.push('warming'), () => states.push('scanning'));
    assert.deepEqual(states, ['warming', 'scanning']);
    assert.deepEqual(requests, ['/api/health', '/api/health', '/api/predict']);
    assert.equal(result.mon, 'pizza');
});

test('cancelling during startup discards the pending upload', async context => {
    const scan = new AbortController();
    const upstream = context.mock.method(globalThis, 'fetch', async () => new Response(null, {status:502}));
    await assert.rejects(predictFood100('/api', new FormData(), scan.signal,
        () => scan.abort(), () => assert.fail('Reported ready after cancel')), {name:'AbortError'});
    assert.equal(upstream.mock.callCount(), 1);
});
