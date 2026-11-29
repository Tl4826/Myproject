import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GET, POST } from '../src/app/api/[endpoint]/route.runtime.js';

const worker = 'https://nutrivn.example.test';
const ready = {ok:true, class_count:100, classes:Array.from({length:100}, (_, index) => 'food' + index)};
const multipartType = 'multipart/form-data; boundary=synthetic';
const multipartBody = '--synthetic\r\nContent-Disposition: form-data; name="file"; filename="qa.jpg"\r\n\r\nsynthetic\r\n--synthetic--\r\n';

async function request(context, endpoint, type, body, fetchUpstream, signal) {
    const hosting = process.env.NUTRIVN_HOSTING;
    process.env.NUTRIVN_HOSTING = 'cloudflare';
    context.after(() => {
        if (hosting === undefined) delete process.env.NUTRIVN_HOSTING;
        else process.env.NUTRIVN_HOSTING = hosting;
    });
    context.mock.method(globalThis, 'fetch', fetchUpstream);
    const method = endpoint === 'health' ? 'GET' : 'POST';
    const req = new Request(worker + '/api/' + endpoint, {
        method, headers:type ? {'Content-Type':type, Origin:worker} : undefined, body, signal
    });
    return (method === 'GET' ? GET : POST)(req, {params:Promise.resolve({endpoint})});
}

test('prediction replays the buffered upload after a Render startup 502', async context => {
    const requests = [];
    const response = await request(context, 'predict', multipartType, multipartBody, async (url, options) => {
        requests.push({url:String(url), method:options.method, body:options.body, signal:options.signal, redirect:options.redirect});
        if (requests.length === 1) return new Response('Render starting', {status:502});
        if (requests.length === 2) throw new TypeError('fetch failed');
        if (requests.length === 3) return new Response('Render unavailable', {status:503});
        return options.method === 'GET' ? Response.json(ready) : Response.json({mon:'Pho'});
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {mon:'Pho'});
    assert.equal(requests.length, 5);
    assert.deepEqual(requests.map(({method}) => method), ['POST', 'GET', 'GET', 'GET', 'POST']);
    const [initial, probe, , , retry] = requests;
    assert.equal(initial.body, retry.body);
    assert.notEqual(initial.signal, retry.signal);
    assert.equal(initial.url, 'https://nutrivn-food100.onrender.com/predict');
    assert.equal(initial.redirect, 'manual');
    assert.equal(new TextDecoder().decode(initial.body), multipartBody);
    assert.equal(probe.url, 'https://nutrivn-food100.onrender.com/health');
    assert.equal(probe.method, 'GET');
    assert.equal(probe.body, undefined);
    assert.notEqual(probe.signal, initial.signal);
});

test('invalid uploads and auth writes are never replayed', async context => {
    for (const [endpoint, type, body, status] of [
        ['predict', multipartType, multipartBody, 400],
        ['predict', multipartType, multipartBody, 500],
        ['email-auth', 'application/json', '{}', 502],
        ['social-auth', 'application/json', '{}', 503],
        ['diary', 'application/json', '{}', 504]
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


test('health makes one attempt and rejects a Render startup page', async context => {
    let calls = 0;
    const response = await request(context, 'health', undefined, undefined, async () => {
        calls++;
        return new Response('<html>Starting</html>', {headers:{'Content-Type':'text/html'}});
    });
    assert.equal(calls, 1);
    assert.equal(response.status, 503);
    assert.equal(response.headers.get('Retry-After'), '3');
    assert.equal((await response.json()).code, 'FOOD100_UNAVAILABLE');
});

test('a JSON response from the wrong model never permits an upload replay', async context => {
    let uploads = 0;
    const response = await request(context, 'predict', multipartType, multipartBody, async (_url, options) => {
        if (options.method === 'GET') return Response.json({...ready, class_count:50});
        uploads++;
        return new Response(null, {status:503});
    });
    assert.equal(uploads, 1);
    assert.equal(response.status, 500);
});

test('prediction attempts stop after three uploads even if health remains ready', async context => {
    let uploads = 0;
    const response = await request(context, 'predict', multipartType, multipartBody, async (_url, options) => {
        if (options.method === 'GET') return Response.json(ready);
        uploads++;
        return new Response(null, {status:504});
    });
    assert.equal(uploads, 3);
    assert.equal(response.status, 503);
    assert.equal((await response.json()).code, 'FOOD100_UNAVAILABLE');
});

test('cancelling during backoff prevents further upstream requests', async context => {
    const scan = new AbortController();
    let calls = 0;
    const response = await request(context, 'predict', multipartType, multipartBody, async () => {
        calls++;
        setTimeout(() => scan.abort(), 10);
        return new Response(null, {status:503});
    }, scan.signal);
    assert.equal(response.status, 503);
    assert.equal(calls, 1);
});
