import { NextResponse } from 'next/server';
import { runtimeBackend } from '../../../lib/runtime-backend.mjs';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const reply = (status, body) => NextResponse.json(body, {status, headers:{'Cache-Control':'private, no-store', Vary:'Cookie'}});

export async function GET(req) {
    const token = req.cookies.get('nutrivn_session')?.value;
    if (!token || !/^[a-f0-9]{64}$/.test(token)) return reply(401,{error:'Cần đăng nhập'});
    const { readOrigin } = runtimeBackend();
    if (!readOrigin) return reply(503,{error:'Dịch vụ chưa được cấu hình'});
    try {
        const timeoutMs = process.env.NUTRIVN_HOSTING === 'cloudflare' ? 90000 : 8000;
        const response = await fetch(readOrigin+'/api/diary',{
            method:'GET', headers:{cookie:'nutrivn_session='+token},
            cache:'no-store', redirect:'manual', signal:AbortSignal.timeout(timeoutMs)
        });
        // Non-2xx responses (including redirects) are rejected below; no cookies follow redirects.
        if (response.status === 401 || response.status === 403) return reply(401,{error:'Cần đăng nhập'});
        if (!response.ok) return reply(503,{error:'Nhật ký tạm thời không khả dụng'});
        const data = await response.json();
        if (!Array.isArray(data.meals)) return reply(503,{error:'Dữ liệu không hợp lệ'});
        // Only the existing account-scoped diary response is returned. The report page
        // derives its aggregates from the same authenticated collection.
        return reply(200,{meals:data.meals});
    } catch { return reply(503,{error:'Nhật ký tạm thời không khả dụng'}); }
}
