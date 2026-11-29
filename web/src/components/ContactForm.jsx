'use client';

import { useState } from 'react';

const TOPICS = ['Góp ý tính năng và giao diện', 'Báo lỗi hệ thống', 'Đề xuất thêm món ăn', 'Liên hệ khác'];

export default function ContactForm() {
    const [topic, setTopic] = useState(TOPICS[0]);
    const [message, setMessage] = useState('');
    const [status, setStatus] = useState('');

    const copyDraft = async event => {
        event.preventDefault();
        if (!message.trim()) return;
        try {
            await navigator.clipboard.writeText(`${topic}\n\n${message.trim()}`);
            setStatus('Đã sao chép. Dán nội dung vào kênh liên hệ bạn chọn để gửi.');
        } catch {
            setStatus('Không thể sao chép tự động. Bạn có thể chọn và sao chép nội dung thủ công.');
        }
    };

    const inputClass = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900';

    return (
        <form onSubmit={copyDraft} className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div>
                <h2 className="text-lg font-black text-slate-900">Soạn góp ý cho NutriVN</h2>
                <p className="mt-1 text-sm text-slate-600">Sao chép bản nháp rồi gửi qua một kênh liên hệ bên cạnh. Tránh đưa thông tin cá nhân vào issue công khai trên GitHub.</p>
            </div>
            <div className="space-y-1">
                <label htmlFor="contact-topic" className="block text-sm font-bold text-slate-700">Chủ đề</label>
                <select id="contact-topic" value={topic} onChange={event => { setTopic(event.target.value); setStatus(''); }} className={inputClass}>
                    {TOPICS.map(item => <option key={item}>{item}</option>)}
                </select>
            </div>
            <div className="space-y-1">
                <label htmlFor="contact-message" className="block text-sm font-bold text-slate-700">Nội dung tin nhắn</label>
                <textarea id="contact-message" rows={5} maxLength={1000} value={message}
                    onChange={event => { setMessage(event.target.value); setStatus(''); }}
                    placeholder="Mô tả câu hỏi hoặc lỗi bạn gặp phải…" required className={inputClass + ' resize-y'} />
            </div>
            <button type="submit" disabled={!message.trim()} className="w-full rounded-2xl bg-emerald-700 py-3 text-sm font-black text-white hover:bg-emerald-800 disabled:opacity-60">
                Sao chép bản nháp
            </button>
            {status && <p role="status" className="text-sm text-slate-700">{status}</p>}
        </form>
    );
}
