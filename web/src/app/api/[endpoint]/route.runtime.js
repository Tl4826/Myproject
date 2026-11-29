import { setTimeout as wait } from 'node:timers/promises';

// Same-origin gateway for Cloudflare; only fixed trusted upstreams are reachable.
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
const authOrigin = 'https://nutrivn-auth-api.onrender.com';
const aiOrigin = 'https://nutrivn-food100.onrender.com';
const methods = { 'email-auth':['POST'], 'social-auth':['GET','POST','DELETE'], diary:['GET','POST','PATCH','DELETE'], health:['GET'], predict:['POST'] };
const reply = (status, error) => Response.json({error}, {status, headers:{'Cache-Control':'private, no-store'}});
const aiRetryDelays = [0, 2000, 4000, 8000, 12000, 12000, 12000, 12000, 12000];
const transientAiStatuses = new Set([502, 503, 504]);

// Keep the existing end-to-end budget; a single slow Render response must
// not consume it before readiness polling can start.
const aiAttemptTimeout = { GET:10000, POST:25000 };
const transientFetchError = err => ['TimeoutError','AbortError','TypeError'].includes(err?.name);
const starting = () => reply(503, 'Dịch vụ nhận diện đang khởi động. Vui lòng thử lại.');

async function aiFetch(target, options) {
    const signal = AbortSignal.any([options.signal, AbortSignal.timeout(aiAttemptTimeout[options.method])]);
    try {
        return await fetch(target, {...options, signal});
    } catch (err) {
        if (options.signal.aborted || transientFetchError(err)) return null;
        throw err;
    }
}

async function fetchFood100(target, options) {
    // Prediction is read-only and its multipart body is already buffered.
    // Keep retries scoped to AI; never replay auth or diary traffic.
    for (const delay of aiRetryDelays) {
        if (options.signal.aborted) break;
        if (delay) {
            try {
                await wait(delay, undefined, {signal:options.signal});
            } catch (err) {
                if (options.signal.aborted) break;
                throw err;
            }
            if (options.method === 'POST') {
                const health = await aiFetch(new URL('/health', target), {
                    method:'GET', redirect:options.redirect, cache:options.cache, signal:options.signal
                });
                if (!health) continue;
                if (health.status >= 300 && health.status < 400) {
                    await health.body?.cancel();
                    throw new Error('Unexpected upstream redirect');
                }
                let ready = false;
                if (health.ok && health.headers.get('content-type')?.includes('application/json')) {
                    try { ready = (await health.json())?.ok === true; }
                    catch (err) {
                        if (!(err instanceof SyntaxError) && !transientFetchError(err)) throw err;
                    }
                } else {
                    await health.body?.cancel();
                }
                if (!ready) continue;
            }
        }
        if (options.signal.aborted) break;
        const response = await aiFetch(target, options);
        if (!response) continue;
        if (!transientAiStatuses.has(response.status)) return response;
        await response.body?.cancel();
    }
    return starting();
}

async function gateway(req, context) {
    if (process.env.NUTRIVN_HOSTING !== 'cloudflare') return reply(404,'Not found');
    const { endpoint } = await context.params;
    if (!Object.hasOwn(methods,endpoint)) return reply(404,'Not found');
    if (!methods[endpoint].includes(req.method)) return reply(405,'Method not allowed');
    const ai = endpoint === 'health' || endpoint === 'predict';
    const origin = req.headers.get('origin');
    const ownOrigin = new URL(req.url).origin;
    if (origin && origin !== ownOrigin) return reply(403,'Origin not allowed');
    if (!['GET','HEAD'].includes(req.method) && req.headers.get('sec-fetch-site') === 'cross-site') return reply(403,'Origin not allowed');
    const target = new URL((ai ? aiOrigin : authOrigin) + (ai ? '/' : '/api/') + endpoint);
    if (endpoint === 'diary' && req.method === 'DELETE') {
        const id = new URL(req.url).searchParams.get('id');
        if (id !== null) target.searchParams.set('id',id);
    }
    const headers = new Headers();
    if (!ai) {
        const session = (req.headers.get('cookie') || '').split(';').map(x=>x.trim()).find(x=>/^nutrivn_session=[a-f0-9]{64}$/.test(x));
        if (session) headers.set('cookie',session);
        if (origin) headers.set('origin',authOrigin);
    }
    try {
        let body;
        if (req.method === 'POST' || req.method === 'PATCH') {
            const type = req.headers.get('content-type') || '';
            if (ai ? !/^multipart\/form-data;\s*boundary=/i.test(type) : !/^application\/json(?:;|$)/i.test(type)) return reply(415,'Unsupported content type');
            headers.set('content-type',type);
            const limit = ai ? 9*1024*1024 : 64*1024;
            const reader = req.body?.getReader();
            if (!reader) return reply(400,'Missing body');
            const chunks=[];let size=0;
            while (true) {
                const {done,value} = await reader.read();
                if (done) break;
                size += value.byteLength;
                if (size > limit) { await reader.cancel(); return reply(413,'Request too large'); }
                chunks.push(value);
            }
            body=new Uint8Array(size);let offset=0;
            for (const chunk of chunks) {body.set(chunk,offset);offset+=chunk.byteLength;}
        }
        const options = {method:req.method,headers,body,redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(90000)};
        const response = ai ? await fetchFood100(target, options) : await fetch(target, options);
        // Workers supports manual redirects, not error mode. Never follow or forward a redirect.
        if (response.status >= 300 && response.status < 400) {
            throw new Error('Unexpected upstream redirect');
        }
        const out = new Headers({'Cache-Control':'private, no-store','Content-Type':response.headers.get('content-type') || 'application/json','Vary':'Cookie'});
        if (!ai) {
            const cookie=response.headers.get('set-cookie');
            if (cookie && cookie.startsWith('nutrivn_session=')) out.append('set-cookie',cookie);
        }
        return new Response(response.body,{status:response.status,headers:out});
    } catch (err) {
        // Record bounded diagnostics, never the request URL, cookie, body or raw error.
        const message = String(err?.message || '');
        const kind = /redirect/i.test(message) ? 'redirect'
            : /cache/i.test(message) ? 'cache'
            : /timeout|abort/i.test(message) || err?.name === 'TimeoutError' ? 'timeout'
            : /network|fetch|connect|socket|dns/i.test(message) ? 'network'
            : /stream|body/i.test(message) ? 'stream'
            : 'other';
        console.error('nutrivn_gateway_upstream_failure', {endpoint, method:req.method, kind});
        return reply(503,'Dịch vụ tạm thời không khả dụng');
    }
}
export {gateway as GET,gateway as POST,gateway as PATCH,gateway as DELETE};
