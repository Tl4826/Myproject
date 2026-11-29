import { setTimeout as wait } from 'node:timers/promises';

// Same-origin gateway for Cloudflare; only fixed trusted upstreams are reachable.
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
const authOrigin = 'https://nutrivn-auth-api.onrender.com';
const aiOrigin = 'https://nutrivn-food100.onrender.com';
const methods = { 'email-auth':['POST'], 'social-auth':['GET','POST','DELETE'], diary:['GET','POST','PATCH','DELETE'], health:['GET'], predict:['POST'] };
const reply = (status, error) => Response.json({error}, {status, headers:{'Cache-Control':'private, no-store'}});
const aiRetryDelays = [2000, 3000, 5000, 8000, 10000, 12000, 12000, 12000];
const transientAiStatuses = new Set([502, 503, 504]);
const isJson = response => response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() === 'application/json';
const aiUnavailable = () => Response.json({
    code:'FOOD100_UNAVAILABLE',
    error:'Dịch vụ nhận diện chưa sẵn sàng. Vui lòng thử lại.'
}, {status:503, headers:{'Cache-Control':'private, no-store', 'Retry-After':'3'}});

// A proxy error, startup page, or per-attempt timeout can occur before
// Render has routed traffic to Uvicorn. The outer signal owns the full budget.
async function fetchAiAttempt(target, options, timeout, checkReady = false) {
    const signal = AbortSignal.any([options.signal, AbortSignal.timeout(timeout)]);
    try {
        const response = await fetch(target, {...options, signal});
        if (transientAiStatuses.has(response.status) || (response.ok && !isJson(response))) {
            await response.body?.cancel();
            return null;
        }
        if (!response.ok) return response;

        const payload = await response.json();
        if (checkReady && (payload?.ok !== true || payload.class_count !== 100 ||
            !Array.isArray(payload.classes) || payload.classes.length !== 100 ||
            new Set(payload.classes).size !== 100 ||
            !payload.classes.every(label => typeof label === 'string' && label.trim()))) {
            return reply(500, 'Food100 readiness response is invalid');
        }
        return Response.json(payload, {status:response.status});
    } catch (error) {
        options.signal.throwIfAborted();
        if (signal.aborted || error instanceof TypeError) return null;
        throw error;
    }
}

async function fetchFood100(target, options) {
    if (options.method === 'GET') {
        return await fetchAiAttempt(target, options, 5000, true) ?? aiUnavailable();
    }

    // Replay only inference, using the same buffered upload. A readiness probe
    // gates each replay and the loop allows at most three uploads.
    let response = await fetchAiAttempt(target, options, 25000);
    let uploads = 1;
    const healthUrl = new URL('/health', target);
    for (const delay of aiRetryDelays) {
        if (response || uploads === 3) break;
        await wait(delay, undefined, {signal:options.signal});
        const health = await fetchAiAttempt(healthUrl, {
            ...options, method:'GET', headers:undefined, body:undefined
        }, 5000, true);
        if (!health) continue;
        await health.body?.cancel();
        if (!health.ok) {
            if (health.status >= 300 && health.status < 400) throw new Error('Unexpected upstream redirect');
            return reply(health.status, 'Food100 readiness check failed');
        }
        uploads++;
        response = await fetchAiAttempt(target, options, 25000);
    }
    return response ?? aiUnavailable();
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
        const options = {method:req.method,headers,body,redirect:'manual',cache:'no-store',signal:ai ? AbortSignal.any([req.signal, AbortSignal.timeout(90000)]) : AbortSignal.timeout(90000)};
        const response = ai ? await fetchFood100(target, options) : await fetch(target, options);
        // Workers supports manual redirects, not error mode. Never follow or forward a redirect.
        if (response.status >= 300 && response.status < 400) {
            await response.body?.cancel();
            throw new Error('Unexpected upstream redirect');
        }
        const out = new Headers({'Cache-Control':'private, no-store','Content-Type':response.headers.get('content-type') || 'application/json','Vary':'Cookie'});
        if (ai && response.headers.has('retry-after')) out.set('Retry-After', response.headers.get('retry-after'));
        if (!ai) {
            const cookie=response.headers.get('set-cookie');
            if (cookie && cookie.startsWith('nutrivn_session=')) out.append('set-cookie',cookie);
        }
        return new Response(response.body,{status:response.status,headers:out});
    } catch (err) {
        if (ai && req.signal.aborted) return aiUnavailable();
        // Record bounded diagnostics, never the request URL, cookie, body or raw error.
        const message = String(err?.message || '');
        const kind = /redirect/i.test(message) ? 'redirect'
            : /cache/i.test(message) ? 'cache'
            : /timeout|abort/i.test(message) || err?.name === 'TimeoutError' ? 'timeout'
            : /network|fetch|connect|socket|dns/i.test(message) ? 'network'
            : /stream|body/i.test(message) ? 'stream'
            : 'other';
        console.error('nutrivn_gateway_upstream_failure', {endpoint, method:req.method, kind});
        return ai && (kind === 'timeout' || kind === 'network') ? aiUnavailable() : reply(503,'Dịch vụ tạm thời không khả dụng');
    }
}
export {gateway as GET,gateway as POST,gateway as PATCH,gateway as DELETE};
