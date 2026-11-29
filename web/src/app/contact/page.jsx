import Link from 'next/link';
import PublicHeader from '../../components/PublicHeader.jsx';
import PublicFooter from '../../components/PublicFooter.jsx';
import ContactForm from '../../components/ContactForm.jsx';

export const metadata = {
    title: 'Liên hệ',
    description:
        'Soạn góp ý, báo lỗi hệ thống hoặc đề xuất món ăn Việt mới và gửi cho đội ngũ NutriVN qua các kênh liên hệ.',
};

const CHANNELS = [
    {
        kind: 'github',
        label: 'GitHub Repository (Báo lỗi & Issue)',
        value: 'github.com/Tl4826/Myproject/issues',
        href: 'https://github.com/Tl4826/Myproject/issues',
        external: true,
    },
    {
        kind: 'github',
        label: 'GitHub liên hệ trực tiếp (Võ Quốc Huy)',
        value: 'github.com/Huysadboy2610',
        href: 'https://github.com/Huysadboy2610',
        external: true,
    },
    {
        kind: 'mail',
        label: 'Email hỗ trợ',
        value: 'huyvodtrai12345@gmail.com',
        href: 'mailto:huyvodtrai12345@gmail.com',
        external: false,
    },
];

function ChannelIcon({ kind }) {
    if (kind === 'github') {
        return (
            <svg className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
            </svg>
        );
    }
    return (
        <svg className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="m22 7-10 7L2 7" />
        </svg>
    );
}

export default function ContactPage() {
    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
            <PublicHeader />

            <main className="flex-1">
                <section className="bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-600 text-white">
                    <div className="max-w-5xl mx-auto px-4 py-10 sm:py-14 space-y-3">
                        <span className="inline-flex items-center gap-1.5 bg-white/15 border border-white/25 px-3 py-1 rounded-full text-xs font-extrabold">
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect x="2" y="4" width="20" height="16" rx="2" />
                                <path d="m22 7-10 7L2 7" />
                            </svg>
                            Liên hệ NutriVN
                        </span>
                        <h1 className="text-3xl sm:text-4xl font-black leading-tight">
                            Chúng tôi luôn sẵn sàng lắng nghe bạn
                        </h1>
                        <p className="text-sm text-emerald-50/95 max-w-2xl">
                            Bạn có thể góp ý về giao diện, đề xuất món mới hoặc báo lỗi qua các kênh liên hệ bên dưới.
                        </p>
                    </div>
                </section>

                <section className="max-w-5xl mx-auto px-4 py-10">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        <aside className="lg:col-span-5 space-y-4">
                            <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
                                <h2 className="flex items-center gap-2 text-base font-black text-slate-900">
                                    <svg className="w-4 h-4 text-emerald-700 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                    </svg>
                                    Kênh liên hệ chính thức
                                </h2>
                                <div className="space-y-3">
                                    {CHANNELS.map(ch => (
                                        <a
                                            key={ch.label}
                                            href={ch.href}
                                            target={ch.external ? '_blank' : undefined}
                                            rel={ch.external ? 'noreferrer' : undefined}
                                            className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 transition-colors"
                                        >
                                            <ChannelIcon kind={ch.kind} />
                                            <div className="min-w-0">
                                                <div className="text-xs font-extrabold text-slate-900">{ch.label}</div>
                                                <div className="text-xs font-semibold text-emerald-700 truncate">{ch.value}</div>
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            </div>

                            <div className="rounded-3xl bg-emerald-50 border border-emerald-200 p-5 space-y-2 text-xs">
                                <div className="flex items-center gap-1.5 font-black text-emerald-900">
                                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <circle cx="12" cy="12" r="10" />
                                        <polyline points="12 6 12 12 16 14" />
                                    </svg>
                                    Thời gian phản hồi
                                </div>
                                <p className="text-emerald-800 leading-relaxed">
                                    Thứ 2 – Chủ nhật (08:00 – 21:00). Các vấn đề kỹ thuật nên mở trực tiếp Issue trên GitHub để theo dõi tiến độ xử lý.
                                </p>
                                <div className="pt-1">
                                    <Link href="/about" className="font-extrabold text-emerald-700 underline hover:text-emerald-900">
                                        Tìm hiểu thêm về đội ngũ NutriVN →
                                    </Link>
                                </div>
                            </div>
                        </aside>

                        <div className="lg:col-span-7">
                            <ContactForm />
                        </div>
                    </div>
                </section>
            </main>

            <PublicFooter />
        </div>
    );
}
