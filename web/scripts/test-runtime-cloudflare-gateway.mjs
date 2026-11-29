import assert from 'node:assert/strict';
import { test } from 'node:test';
import { POST } from '../src/app/api/[endpoint]/route.runtime.js';

const worker = 'https://nutrivn.example.test';
const multipartType = 'multipart/form-data; boundary=synthetic';
const multipartBody = '--synthetic\r\nContent-Disposition: form-data; name="file"; filename="qa.jpg"\r\n\r\nsynthetic\r\n--synthetic--\r\n';

async function request(context, endpoint, type, body, fetchUpstream) {
    const hosting = process.env.NUTRIVN_HOSTING;
    process.env.NUTRIVN_HOSTING = 'cloudflare';
    context.after(() => {
        if (hosting === undefined) delete process.env.NUTRIVN_HOSTING;
        else process.env.NUTRIVN_HOSTING = hosting;
    });
    context.mock.method(globalThis, 'fetch', fetchUpstream);
    const req = new Request(worker + '/api/' + endpoint, {
        method:'POST', headers:{'Content-Type':type, Origin:worker}, body
    });
    return POST(req, {params:Promise.resolve({endpoint})});
}

test('prediction replays the buffered upload after a Render startup 502', async context => {
    const requests = [];
    const response = await request(context, 'predict', multipartType, multipartBody, async (url, options) => {
        requests.push({url:String(url), method:options.method, body:options.body, signal:options.signal, redirect:options.redirect});
        if (requests.length === 1) return new Response('Render starting', {status:502});
        return options.method === 'GET' ? Response.json({ok:true}) : Response.json({mon:'Pho'});
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {mon:'Pho'});
    assert.equal(requests.length, 3);
    const [initial, probe, retry] = requests;
    assert.deepEqual(initial, retry);
    assert.equal(initial.url, 'https://nutrivn-food100.onrender.com/predict');
    assert.equal(initial.redirect, 'manual');
    assert.equal(new TextDecoder().decode(initial.body), multipartBody);
    assert.equal(probe.url, 'https://nutrivn-food100.onrender.com/health');
    assert.equal(probe.method, 'GET');
    assert.equal(probe.body, undefined);
    assert.equal(probe.signal, initial.signal);
});

test('invalid uploads and auth writes are never replayed', async context => {
    for (const [endpoint, type, body, status] of [
        ['predict', multipartType, multipartBody, 400],
        ['email-auth', 'application/json', '{}', 502]
    ]) {
        await context.test(endpoint, async step => {
            let calls = 0;
            const response = await request(step, endpoint, type, body, async () => {
                calls++;
                return Response.json({error:'synthetic upstream response'}, {status});
            });
            assert.equal(response.status, status);
            assert.equal(calls, 1);
        });
    }
});
