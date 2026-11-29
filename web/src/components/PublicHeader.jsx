'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '../context/AppContext.jsx';

export default function PublicHeader() {
    const pathname = usePathname();
    const { isLoggedIn } = useApp();
    const homeHref = isLoggedIn ? '/home' : '/';

    const linkCls = active =>
        `px-2 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold whitespace-nowrap transition-colors ${
            active
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'text-slate-600 hover:text-emerald-700 hover:bg-slate-100'
        }`;

    return (
        <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40">
            <div className="max-w-5xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-1.5 sm:gap-3">
                <Link href={homeHref} className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 overflow-hidden rounded-xl bg-emerald-600 shadow-sm shrink-0">
                        <img
                            src="https://i.pinimg.com/originals/ab/9e/c8/ab9ec8e1b0a77576fa6f5f377b2038a3.jpg"
                            alt="Logo NutriVN"
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <div>
                        <span className="block font-black text-slate-900 text-sm sm:text-base leading-tight">NutriVN</span>
                        <span className="hidden sm:block text-[10px] text-emerald-600 font-bold">Web Platform AI Việt Nam</span>
                    </div>
                </Link>

                <nav aria-label="Điều hướng chính" className="flex items-center gap-0.5 sm:gap-2 min-w-0">
                    <Link href={homeHref} className={linkCls(pathname === '/')}>
                        Trang chủ
                    </Link>
                    <Link
                        href="/about"
                        aria-current={pathname === '/about' ? 'page' : undefined}
                        className={linkCls(pathname === '/about')}
                    >
                        Giới thiệu
                    </Link>
                    <Link
                        href="/contact"
                        aria-current={pathname === '/contact' ? 'page' : undefined}
                        className={linkCls(pathname === '/contact')}
                    >
                        Liên hệ
                    </Link>
                </nav>

                <Link
                    href={isLoggedIn ? '/home' : '/login'}
                    className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] sm:text-xs whitespace-nowrap shrink-0 shadow-sm transition-colors"
                >
                    {isLoggedIn ? (
                        <>
                            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M3 10.5 12 3l9 7.5" />
                                <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
                            </svg>
                            <span>Vào ứng dụng</span>
                        </>
                    ) : (
                        <>
                            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <circle cx="12" cy="8" r="4" />
                                <path d="M4 20c0-3.8 3.6-6 8-6s8 2.2 8 6" />
                            </svg>
                            <span>Đăng nhập</span>
                        </>
                    )}
                </Link>
            </div>
        </header>
    );
}
