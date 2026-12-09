import Link from 'next/link';
import { Phone, Mail, MapPin, ShieldCheck } from 'lucide-react';
import type { Category, GeneralSettings } from '@/types/database';

export function SiteFooter({
  categories,
  settings,
}: {
  categories: Category[];
  settings: GeneralSettings;
}) {
  return (
    <footer className="bg-[#1E293B] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand & Legal Info */}
        <div className="space-y-4">
          <div className="inline-block bg-white px-3 py-2 rounded-xl">
            <img
              src={settings.logoUrl || '/logo.png'}
              alt={settings.brandName}
              className="h-12 w-auto object-contain"
            />
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Manufactured by <strong className="text-white">{settings.companyName}</strong>.
            Engineered in Ahmedabad for restorative comfort, orthopedic spinal alignment, and
            dependable Indian craftsmanship.
          </p>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0097B2]/20 border border-[#0097B2]/40 text-xs font-semibold text-[#67E8F9]">
            <ShieldCheck className="w-4 h-4" />
            {settings.certification} Certified Manufacturing
          </div>
        </div>

        {/* Shop Categories (Admin Configured) */}
        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
            Shop Mattresses
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/mattresses" className="hover:text-[#38BDF8] transition">
                All Mattresses
              </Link>
            </li>
            {categories.map((cat) => (
              <li key={cat.id}>
                <Link href={`/category/${cat.slug}`} className="hover:text-[#38BDF8] transition">
                  {cat.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/mattress-by-size" className="hover:text-[#38BDF8] transition">
                Mattress by Size Guide
              </Link>
            </li>
          </ul>
        </div>

        {/* Company & Support */}
        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
            Company & Policies
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/about" className="hover:text-[#38BDF8] transition">
                About Renwells
              </Link>
            </li>
            <li>
              <Link href="/manufacturing" className="hover:text-[#38BDF8] transition">
                Manufacturing Facility
              </Link>
            </li>
            <li>
              <Link href="/quality-certification" className="hover:text-[#38BDF8] transition">
                Quality & Certification
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-[#38BDF8] transition">
                Sleep Blog
              </Link>
            </li>
            <li>
              <Link href="/faqs" className="hover:text-[#38BDF8] transition">
                FAQs
              </Link>
            </li>
            <li>
              <Link href="/track-order" className="hover:text-[#38BDF8] transition">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link href="/privacy-policy" className="hover:text-[#38BDF8] transition">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms-conditions" className="hover:text-[#38BDF8] transition">
                Terms & Conditions
              </Link>
            </li>
            <li>
              <Link href="/return-refund-policy" className="hover:text-[#38BDF8] transition">
                Return & Refund Policy
              </Link>
            </li>
            <li>
              <Link href="/shipping-policy" className="hover:text-[#38BDF8] transition">
                Shipping Policy
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact & Social */}
        <div className="space-y-4">
          <h4 className="text-white font-bold text-sm uppercase tracking-wider">
            Factory & Customer Desk
          </h4>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#0097B2] shrink-0 mt-1" />
              <span>{settings.address}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#0097B2] shrink-0" />
              <div className="flex flex-wrap gap-2">
                <a href={`tel:+91${settings.phonePrimary}`} className="hover:text-white">
                  {settings.phonePrimary}
                </a>
                <span>/</span>
                <a href={`tel:+91${settings.phoneSecondary}`} className="hover:text-white">
                  {settings.phoneSecondary}
                </a>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#0097B2] shrink-0" />
              <a href={`mailto:${settings.email}`} className="hover:text-white break-all">
                {settings.email}
              </a>
            </div>
          </div>

          <div className="pt-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Connect With Us
            </p>
            <div className="flex items-center gap-3">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Renwells Mattress on Instagram"
                title="Instagram"
                className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-gradient-to-tr hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] flex items-center justify-center text-white transition shadow-sm"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Renwells Mattress on Facebook"
                title="Facebook"
                className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-[#1877F2] flex items-center justify-center text-white transition shadow-sm"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                </svg>
              </a>
              <a
                href={settings.googleBusinessUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Renwells Mattress on Google Business"
                title="Google Business Profile"
                className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-white hover:text-slate-900 flex items-center justify-center text-white transition shadow-sm group"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="currentColor" className="group-hover:fill-[#4285F4]" d="M21.805 10.023h-9.72v3.955h5.588c-.241 1.298-.972 2.398-2.069 3.133v2.605h3.348c1.959-1.804 3.088-4.462 3.088-7.619 0-.71-.064-1.394-.235-2.074z" />
                  <path fill="currentColor" className="group-hover:fill-[#34A853]" d="M12.085 22c2.797 0 5.144-.927 6.859-2.514l-3.348-2.605c-.927.621-2.114.988-3.511.988-2.7 0-4.986-1.824-5.803-4.274H2.821v2.688C4.527 19.67 8.032 22 12.085 22z" />
                  <path fill="currentColor" className="group-hover:fill-[#FBBC05]" d="M6.282 13.595A5.952 5.952 0 0 1 5.966 12c0-.554.113-1.093.316-1.595V7.717H2.821A9.97 9.97 0 0 0 2 12c0 1.613.386 3.138 1.071 4.283l3.211-2.688z" />
                  <path fill="currentColor" className="group-hover:fill-[#EA4335]" d="M12.085 6.131c1.521 0 2.887.523 3.961 1.55l2.971-2.971C17.224 3.038 14.877 2 12.085 2 8.032 2 4.527 4.33 2.821 7.717l3.461 2.688c.817-2.45 3.103-4.274 5.803-4.274z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800 py-5 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {settings.brandName} ({settings.companyName}). All rights
            reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/contact" className="hover:text-white transition">
              Support
            </Link>
            <Link href="/admin" className="hover:text-[#38BDF8] transition">
              Staff & Admin CRM
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
