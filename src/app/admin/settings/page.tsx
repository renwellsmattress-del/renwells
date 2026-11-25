'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Check, Loader2, Globe, Mail, Phone, MapPin } from 'lucide-react';

interface WebsiteSettings extends Record<string, unknown> {
  store_name: string;
  store_tagline: string;
  store_email: string;
  store_phone_1: string;
  store_phone_2: string;
  store_address: string;
  store_city: string;
  store_state: string;
  store_pincode: string;
  whatsapp_number: string;
  instagram_url: string;
  facebook_url: string;
  google_business_url: string;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  google_analytics_id: string;
  free_shipping_above: number;
  default_shipping_charge: number;
  currency: string;
  razorpay_enabled: boolean;
  cod_enabled: boolean;
  cod_charge: number;
  min_order_amount: number;
  support_hours: string;
}

const DEFAULT_SETTINGS: WebsiteSettings = {
  store_name: 'Renwells Mattress',
  store_tagline: 'Sleep Deeper. Live Better.',
  store_email: 'renwellsmattress@gmail.com',
  store_phone_1: '9723928016',
  store_phone_2: '9978729038',
  store_address: 'Plot No. 7, New Amin State, Gujarat Wagh Bridge, Suresh Farm Road, Gulbai Nagar, Baherampura',
  store_city: 'Ahmedabad',
  store_state: 'Gujarat',
  store_pincode: '380022',
  whatsapp_number: '919723928016',
  instagram_url: 'https://www.instagram.com/renwells.mattress/',
  facebook_url: 'https://www.facebook.com/share/1Ki1jaD36B/',
  google_business_url: 'https://share.google/y6sAFPlnhfU4Ge44a',
  seo_title: 'Renwells Mattress – Premium Mattresses Made in Ahmedabad',
  seo_description: 'Shop premium pocket spring, PU foam, and memory foam mattresses by Renwells Enterprise LLP. ISO 9001:2015 certified. Free delivery across India.',
  seo_keywords: 'mattress, pocket spring, pu foam, memory foam, Ahmedabad, Renwells',
  google_analytics_id: '',
  free_shipping_above: 15000,
  default_shipping_charge: 499,
  currency: 'INR',
  razorpay_enabled: true,
  cod_enabled: true,
  cod_charge: 0,
  min_order_amount: 0,
  support_hours: 'Mon–Sat, 9:00 AM – 7:00 PM IST',
};

const SECTIONS = [
  {
    id: 'brand',
    title: 'Brand & Contact',
    icon: Globe,
    fields: [
      { key: 'store_name', label: 'Store Name', type: 'text' },
      { key: 'store_tagline', label: 'Tagline', type: 'text' },
      { key: 'store_email', label: 'Email', type: 'email' },
      { key: 'store_phone_1', label: 'Phone 1', type: 'tel' },
      { key: 'store_phone_2', label: 'Phone 2', type: 'tel' },
      { key: 'whatsapp_number', label: 'WhatsApp Number (with country code)', type: 'tel' },
      { key: 'support_hours', label: 'Support Hours', type: 'text' },
    ],
  },
  {
    id: 'address',
    title: 'Business Address',
    icon: MapPin,
    fields: [
      { key: 'store_address', label: 'Street Address', type: 'text' },
      { key: 'store_city', label: 'City', type: 'text' },
      { key: 'store_state', label: 'State', type: 'text' },
      { key: 'store_pincode', label: 'Pincode', type: 'text' },
    ],
  },
  {
    id: 'social',
    title: 'Social & Reviews',
    icon: Mail,
    fields: [
      { key: 'instagram_url', label: 'Instagram URL', type: 'url' },
      { key: 'facebook_url', label: 'Facebook URL', type: 'url' },
      { key: 'google_business_url', label: 'Google Business URL', type: 'url' },
      { key: 'google_analytics_id', label: 'Google Analytics ID (G-XXXXXXXX)', type: 'text' },
    ],
  },
  {
    id: 'seo',
    title: 'SEO Settings',
    icon: Globe,
    fields: [
      { key: 'seo_title', label: 'Meta Title', type: 'text' },
      { key: 'seo_description', label: 'Meta Description', type: 'textarea' },
      { key: 'seo_keywords', label: 'Keywords (comma-separated)', type: 'text' },
    ],
  },
  {
    id: 'commerce',
    title: 'Commerce Settings',
    icon: Phone,
    fields: [
      { key: 'free_shipping_above', label: 'Free Shipping Above (₹)', type: 'number' },
      { key: 'default_shipping_charge', label: 'Default Shipping Charge (₹)', type: 'number' },
      { key: 'min_order_amount', label: 'Minimum Order Amount (₹)', type: 'number' },
      { key: 'cod_charge', label: 'COD Charge (₹, 0 = free)', type: 'number' },
    ],
  },
];

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/settings');
      const data = await res.json();
      if (data.settings) {
        setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } finally {
      setSaving(false);
    }
  }

  function updateField(key: string, value: unknown) {
    setSettings((s) => ({ ...s, [key]: value }));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-[#0097B2] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Website Settings</h1>
          <p className="text-sm text-slate-500">Configure your store details, SEO, and payment options</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
            saved
              ? 'bg-green-500 text-white'
              : 'bg-[#0097B2] text-white hover:bg-[#007a90]'
          } disabled:opacity-60`}
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : saved ? (
            <Check className="w-4 h-4" />
          ) : (
            <Check className="w-4 h-4" />
          )}
          {saving ? 'Saving…' : saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      {/* Sections */}
      {SECTIONS.map((section) => (
        <div key={section.id} className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#0097B2]/10 flex items-center justify-center">
              <section.icon className="w-4 h-4 text-[#0097B2]" />
            </div>
            <h2 className="font-bold text-slate-900">{section.title}</h2>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            {section.fields.map((field) => (
              <div key={field.key} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{field.label}</label>
                {field.type === 'textarea' ? (
                  <textarea
                    rows={3}
                    value={(settings as Record<string, unknown>)[field.key] as string || ''}
                    onChange={(e) => updateField(field.key, e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
                  />
                ) : field.type === 'number' ? (
                  <input
                    type="number"
                    min={0}
                    value={(settings as Record<string, unknown>)[field.key] as number || 0}
                    onChange={(e) => updateField(field.key, Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
                  />
                ) : (
                  <input
                    type={field.type}
                    value={(settings as Record<string, unknown>)[field.key] as string || ''}
                    onChange={(e) => updateField(field.key, e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Payment toggles */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6">
        <h2 className="font-bold text-slate-900 mb-4">Payment Methods</h2>
        <div className="space-y-3">
          <label className="flex items-center justify-between p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
            <div>
              <p className="font-semibold text-slate-900">Razorpay (Online Payments)</p>
              <p className="text-xs text-slate-500">UPI, Cards, Net Banking, Wallets</p>
            </div>
            <input
              type="checkbox"
              checked={settings.razorpay_enabled}
              onChange={(e) => updateField('razorpay_enabled', e.target.checked)}
              className="w-5 h-5 accent-[#0097B2]"
            />
          </label>
          <label className="flex items-center justify-between p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
            <div>
              <p className="font-semibold text-slate-900">Cash on Delivery (COD)</p>
              <p className="text-xs text-slate-500">Pay when the product arrives</p>
            </div>
            <input
              type="checkbox"
              checked={settings.cod_enabled}
              onChange={(e) => updateField('cod_enabled', e.target.checked)}
              className="w-5 h-5 accent-[#0097B2]"
            />
          </label>
        </div>
      </div>

      {/* Save again at bottom */}
      <div className="flex justify-end pb-6">
        <button
          onClick={handleSave}
          disabled={saving}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
            saved ? 'bg-green-500 text-white' : 'bg-[#0097B2] text-white hover:bg-[#007a90]'
          } disabled:opacity-60`}
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          {saving ? 'Saving…' : saved ? '✓ All changes saved' : 'Save All Settings'}
        </button>
      </div>
    </div>
  );
}
