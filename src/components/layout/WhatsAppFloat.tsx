'use client';

import React, { useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import type { GeneralSettings } from '@/types/database';

export function WhatsAppFloat({ settings }: { settings: GeneralSettings }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('Hi Renwells team, I need help choosing a mattress size.');
  const [sending, setSending] = useState(false);

  async function handleStartWhatsApp(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    try {
      if (name.trim() && phone.trim()) {
        await fetch('/api/storefront/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            phone: phone.trim(),
            lead_source: 'whatsapp_enquiry',
            notes: message,
          }),
        });
      }
    } finally {
      setSending(false);
      const waText = encodeURIComponent(
        `${message}${name ? `\nName: ${name}` : ''}${phone ? `\nPhone: ${phone}` : ''}`
      );
      window.open(
        `https://wa.me/${settings.whatsappNumber}?text=${waText}`,
        '_blank',
        'noopener,noreferrer'
      );
      setOpen(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open && (
        <div className="mb-3 w-80 max-w-[calc(100vw-2.5rem)] bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
          <div className="bg-[#0097B2] text-white p-4 flex items-center justify-between">
            <div>
              <p className="font-bold text-sm">WhatsApp Sleep Desk</p>
              <p className="text-xs text-cyan-100">RENWELLS MATTRESS • Ahmedabad</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <form onSubmit={handleStartWhatsApp} className="p-4 space-y-3">
            <input
              type="text"
              required
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
            />
            <input
              type="tel"
              required
              placeholder="Phone / WhatsApp Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
            />
            <textarea
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
            />
            <button
              type="submit"
              disabled={sending}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1EB958] text-white font-bold text-sm transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {sending ? 'Connecting...' : 'Chat on WhatsApp'}
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1EB958] text-white shadow-xl flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
        aria-label="WhatsApp Enquiry"
      >
        <MessageCircle className="w-7 h-7" />
      </button>
    </div>
  );
}
