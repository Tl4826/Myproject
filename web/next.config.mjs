import { fileURLToPath } from 'node:url';
import { runtimeBackend } from './src/lib/runtime-backend.mjs';

const runtimeReads = process.env.NUTRIVN_RUNTIME_READS === '1' && !process.env.NEXT_STATIC_EXPORT;
const isStaticExport = Boolean(process.env.NEXT_STATIC_EXPORT || (process.env.VERCEL && !runtimeReads));
const localApiProxy = !isStaticExport ? (process.env.LOCAL_API_PROXY || '').replace(/\/+$/, '') : '';
const { proxyOrigin } = runtimeReads ? runtimeBackend() : {};

if (runtimeReads && process.env.NUTRIVN_STAGING_API_ORIGIN && !proxyOrigin) {
  throw new Error('NUTRIVN_STAGING_API_ORIGIN must be an HTTPS origin for the staging API.');
}

const rewrites = runtimeReads
  ? proxyOrigin && ['email-auth', 'social-auth', 'diary', 'health', 'predict'].map(endpoint => ({
    source: `/api/${endpoint}`,
    destination: `${proxyOrigin}/api/${endpoint}`,
  }))
  : localApiProxy && [{ source: '/api/:path*', destination: `${localApiProxy}/api/:path*` }];

/** @type {import('next').NextConfig} */
const nextConfig = {
  agentRules: false,
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
  ...(isStaticExport ? { output: 'export' } : {}),
  // Runtime handlers use a distinct extension; keep existing production static export unchanged.
  ...(runtimeReads ? { pageExtensions: ['runtime.js', 'jsx', 'js', 'ts', 'tsx'] } : {}),
  env: {
    NEXT_PUBLIC_NUTRIVN_RUNTIME_READS: runtimeReads ? '1' : '0',
    NEXT_PUBLIC_NUTRIVN_FOOD100_READINESS: runtimeReads && process.env.NUTRIVN_HOSTING === 'cloudflare' ? '1' : '0',
  },
  ...(rewrites ? { async rewrites() { return rewrites; } } : {}),
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
