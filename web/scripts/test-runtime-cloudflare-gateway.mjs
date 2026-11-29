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
    assert.deepEqual({...initial, signal:undefined}, {...retry, signal:undefined});
    assert.equal(initial.url, 'https://nutrivn-food100.onrender.com/predict');
    assert.equal(initial.redirect, 'manual');
    assert.equal(new TextDecoder().decode(initial.body), multipartBody);
    assert.equal(probe.url, 'https://nutrivn-food100.onrender.com/health');
    assert.equal(probe.method, 'GET');
    assert.equal(probe.body, undefined);
    assert.notEqual(probe.signal, initial.signal);
    assert.notEqual(retry.signal, initial.signal);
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

test('prediction retries a transient fetch error but waits for readiness JSON', async context => {
    const calls = [];
    const response = await request(context, 'predict', multipartType, multipartBody, async (url, options) => {
        calls.push(options.method);
        if (calls.length === 1) throw new TypeError('fetch failed');
        if (calls.length === 2) return Response.json({ok:false});
        if (calls.length === 3) return Response.json({ok:true});
        return Response.json({mon:'Pho'});
    });
    assert.equal(response.status, 200);
    assert.deepEqual(calls, ['POST','GET','GET','POST']);
});

test('overall abort budget stops retries with controlled AI 503', async context => {
    const timeout = AbortSignal.timeout.bind(AbortSignal);
    context.mock.method(AbortSignal, 'timeout', ms => timeout(ms === 90000 ? 20 : ms));
    let calls = 0;
    const response = await request(context, 'predict', multipartType, multipartBody, async () => {
        calls++;
        return new Response('starting', {status:503});
    });
    assert.equal(response.status, 503);
    assert.equal(calls, 1);
    assert.match((await response.json()).error, /đang khởi động/);
});

test('readiness redirect is never followed or replayed', async context => {
    const calls = [];
    const response = await request(context, 'predict', multipartType, multipartBody, async (url, options) => {
        calls.push(options.method);
        return calls.length === 1 ? new Response('starting', {status:502}) :
            new Response(null, {status:302, headers:{Location:'https://example.invalid/'}});
    });
    assert.equal(response.status, 503);
    assert.deepEqual(calls, ['POST','GET']);
});
