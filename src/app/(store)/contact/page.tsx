import type { Metadata } from 'next';
import { db } from '@/lib/db/store';
import { ContactEnquirySection } from '@/components/storefront/HomeInteractive';
import { Mail, Phone, MapPin, ExternalLink } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Contact RENWELLS MATTRESS (RENWELLS ENTERPRISE LLP) in Baherampura, Ahmedabad. Call 9723928016 / 9978729038 or chat on WhatsApp.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const [settings, products] = await Promise.all([
    db.getSettings(),
    db.getProducts({ onlyActive: true }),
  ]);

  return (
    <div className="bg-white">
      <div className="bg-[#F8FAFC] border-b border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-[#0097B2]">
            Get in Touch
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Contact RENWELLS MATTRESS
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-1.5 text-sm">
              <MapPin className="w-5 h-5 text-[#0097B2]" />
              <p className="font-bold text-slate-900">{settings.general.companyName}</p>
              <p className="text-slate-600">{settings.general.address}</p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-1.5 text-sm">
              <Phone className="w-5 h-5 text-[#0097B2]" />
              <p className="font-bold text-slate-900">Phone & WhatsApp</p>
              <p className="text-slate-600">+91 {settings.general.phonePrimary}</p>
              <p className="text-slate-600">+91 {settings.general.phoneSecondary}</p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2 text-sm">
              <Mail className="w-5 h-5 text-[#C81E6E]" />
              <p className="font-bold text-slate-900">Email & Google Business</p>
              <p className="text-slate-600 break-all">{settings.general.email}</p>
              <a
                href={settings.general.googleBusinessUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0097B2] hover:underline"
              >
                View on Google Business <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <ContactEnquirySection settings={settings.general} products={products} />
    </div>
  );
}
