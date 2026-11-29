const localMock = 'http://127.0.0.1:3001';
const productionOrigins = new Set([
    'https://nutrivn-myproject.vercel.app',
    'https://nutrivn-main.vercel.app',
]);

function parseOrigin(value) {
    if (!value) return null;
    try {
        const url = new URL(value);
        if (!url.username && !url.password && !url.search && !url.hash && url.pathname === '/') {
            return url.origin;
        }
    } catch {
        return null;
    }
    return null;
}

export function runtimeBackend(env = process.env) {
    if (env.NUTRIVN_HOSTING === 'cloudflare') {
        return { readOrigin: 'https://nutrivn-auth-api.onrender.com' };
    }
    if (env.NUTRIVN_STAGING_API_ORIGIN) {
        const staging = parseOrigin(env.NUTRIVN_STAGING_API_ORIGIN);
        if (staging?.startsWith('https://') && !productionOrigins.has(staging)) {
            return { readOrigin: staging, proxyOrigin: staging };
        }
        return {};
    }

    const origin = parseOrigin(env.NUTRIVN_BACKEND_ORIGIN || env.LOCAL_API_PROXY);
    if (origin === localMock && !env.VERCEL) return { readOrigin: origin, proxyOrigin: origin };
    if (productionOrigins.has(origin)) return { readOrigin: origin };
    return {};
}
