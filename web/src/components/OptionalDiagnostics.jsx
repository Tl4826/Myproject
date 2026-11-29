'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { sendCode } from '../lib/telemetry-envelope.mjs';

const GA = process.env.NEXT_PUBLIC_GA_ID || '';
const DSN = process.env.NEXT_PUBLIC_SENTRY_DSN || '';
const validGA = /^G-[A-Z0-9]+$/.test(GA);
const publicRoutes = new Set(['/','/about','/contact']);
const choiceKey = 'nv_optional_diagnostics';
let initialized = false;
let lastView = null;
const seen = new Set();

export default function OptionalDiagnostics() {
  const pathname = usePathname();
  const [choice,setChoice] = useState(null);
  const [ready,setReady] = useState(false);
  const [storageMessage,setStorageMessage] = useState('');
  useEffect(() => {
    try {
      const savedChoice = localStorage.getItem(choiceKey);
      setChoice(savedChoice);
      if (savedChoice === 'yes') {
        setStorageMessage('Lựa chọn đã được lưu: bạn cho phép đo lường trên các trang công khai.');
      } else if (savedChoice === 'no') {
        setStorageMessage('Lựa chọn đã được lưu: đo lường đã được tắt.');
      }
    } catch {
      setChoice(null);
      setStorageMessage('Trình duyệt đang chặn quyền lưu lựa chọn đo lường. NutriVN sẽ không gửi dữ liệu đo lường.');
    }
    setReady(true);
  }, []);
  const allowed = ready && choice === 'yes' && publicRoutes.has(pathname);
  useEffect(() => {
    if (!validGA) return;
    window['ga-disable-'+GA] = !allowed;
    if (!allowed) {
      if (window.gtag) window.gtag('consent','update',{analytics_storage:'denied'});
      lastView = null;
      return;
    }
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
    if (!initialized) {
      window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      window.gtag('js',new Date());
      window.gtag('config',GA,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
        page_location:location.origin+'/',page_referrer:'',page_title:'NutriVN'});
      const script = document.createElement('script');
      script.src = 'https://www.googletagmanager.com/gtag/js?id='+GA;
      script.async = true;
      script.referrerPolicy = 'no-referrer';
      document.head.appendChild(script);
      initialized = true;
    }
    window.gtag('consent','update',{analytics_storage:'granted'});
    if (lastView !== pathname) {
      window.gtag('event','page_view',{page_location:location.origin+pathname,page_referrer:'',page_title:'NutriVN'});
      lastView = pathname;
    }
    return () => { window['ga-disable-'+GA] = true; };
  }, [allowed, pathname]);
  useEffect(() => {
    // Opt-in, public pages only. Never attach ErrorEvent, rejection, stack, URL or personal data.
    if (!allowed || !DSN) return;
    const emit = code => {
      const key = pathname + ':' + code;
      if (seen.has(key)) return;
      seen.add(key);
      void sendCode(DSN, code, 'production', {route: pathname});
    };
    const error = () => emit('browser_runtime');
    const rejection = () => emit('browser_promise');
    window.addEventListener('error',error);
    window.addEventListener('unhandledrejection',rejection);
    return () => { window.removeEventListener('error',error); window.removeEventListener('unhandledrejection',rejection); };
  },[allowed, pathname]);
  if (!ready || !publicRoutes.has(pathname) || (!validGA && !DSN)) return null;
  function save(value) {
    if (validGA && value !== 'yes') window['ga-disable-'+GA] = true;
    try {
      localStorage.setItem(choiceKey,value);
      if (localStorage.getItem(choiceKey) !== value) throw new Error('consent_storage_verification_failed');
      setChoice(value);
      setStorageMessage(value === 'yes'
        ? 'Đã lưu lựa chọn: bạn cho phép đo lường trên các trang công khai.'
        : 'Đã lưu lựa chọn: đo lường đã được tắt.');
    } catch {
      setChoice(null);
      setStorageMessage('Không thể lưu lựa chọn trong trình duyệt. NutriVN sẽ không gửi dữ liệu đo lường; hãy kiểm tra quyền lưu dữ liệu của trang web.');
    }
  }
  return <aside aria-label="Tùy chọn đo lường" className="mx-auto max-w-2xl px-4 py-3 text-sm text-slate-600">
    <p>Đo lường tùy chọn trên các trang công khai (trang chủ, giới thiệu, liên hệ): lượt xem và mã lỗi kỹ thuật, không gửi ảnh, hồ sơ hoặc nhật ký.</p>
    {storageMessage && <p role="status" aria-live="polite" className="mt-2">{storageMessage}</p>}
    <div className="flex flex-wrap gap-3 mt-2">
      <button type="button" aria-pressed={choice==='yes'} onClick={()=>save('yes')} className="underline">Cho phép</button>
      <button type="button" aria-pressed={choice==='no'} onClick={()=>save('no')} className="underline">Từ chối / tắt</button>
    </div>
  </aside>;
}
