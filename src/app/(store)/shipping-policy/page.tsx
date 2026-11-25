import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shipping Policy | Renwells Mattress',
  description: 'Learn about Renwells Mattress delivery timelines, shipping charges, free shipping offers, and areas served across India.',
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="text-xl font-bold text-slate-900 mb-3">{title}</h2>
      <div className="text-slate-600 space-y-3 leading-relaxed">{children}</div>
    </section>
  );
}

function InfoCard({ icon, title, value }: { icon: string; title: string; value: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 text-center">
      <div className="text-3xl mb-2">{icon}</div>
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{title}</p>
      <p className="font-bold text-slate-900 text-sm">{value}</p>
    </div>
  );
}

export default function ShippingPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <nav className="text-sm text-slate-500 mb-8 flex items-center gap-2">
        <Link href="/" className="hover:text-[#0097B2]">Home</Link>
        <span>›</span>
        <span className="text-slate-800">Shipping Policy</span>
      </nav>

      <div className="mb-10 pb-6 border-b border-slate-200">
        <h1 className="text-3xl font-black text-slate-900 mb-2">Shipping Policy</h1>
        <p className="text-sm text-slate-500">Last updated: <strong>November 2026</strong></p>
        <p className="mt-3 text-slate-600">
          At Renwells Mattress, we ensure your premium mattress reaches you safely and on time.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <InfoCard icon="🚚" title="Standard Delivery" value="7–14 Business Days" />
        <InfoCard icon="🏙️" title="Metro Cities" value="5–7 Business Days" />
        <InfoCard icon="🆓" title="Free Shipping" value="Admin Configured" />
        <InfoCard icon="🗺️" title="Coverage" value="Pan India" />
      </div>

      <Section title="1. Delivery Timeline">
        <p>Delivery timelines depend on your location:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Metro cities</strong> (Ahmedabad, Mumbai, Delhi, Bengaluru, etc.): <strong>5–7 business days</strong></li>
          <li><strong>Tier-2 and Tier-3 cities:</strong> <strong>7–10 business days</strong></li>
          <li><strong>Remote and rural areas:</strong> <strong>10–14 business days</strong></li>
        </ul>
        <div className="bg-blue-50 border-l-4 border-blue-500 text-blue-800 p-4 rounded-r-xl text-sm">
          Mattresses are large items. Our logistics partner will coordinate delivery timing with you after dispatch.
        </div>
      </Section>

      <Section title="2. Order Processing Time">
        <p>Orders are processed within <strong>1–2 business days</strong> after payment confirmation. For custom-sized mattresses, allow an additional <strong>5–7 business days</strong> for manufacturing.</p>
        <p>You will receive an email/SMS with your tracking number once dispatched.</p>
      </Section>

      <Section title="3. Shipping Charges">
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Free shipping</strong> available on orders above a minimum value (see checkout for current offer)</li>
          <li>Standard charges apply below the free shipping threshold</li>
          <li>Remote area surcharges may apply for certain pin codes</li>
        </ul>
      </Section>

      <Section title="4. Serviceability Check">
        <p>Not all pin codes may be serviceable. Check availability at checkout or call <a href="tel:+919723928016" className="text-[#0097B2] hover:underline">+91 97239 28016</a>.</p>
      </Section>

      <Section title="5. Order Tracking">
        <p>Once dispatched, you will receive a tracking number via email/SMS. Track your order at <Link href="/track-order" className="text-[#0097B2] hover:underline">Track My Order</Link> using your order number and registered email.</p>
      </Section>

      <Section title="6. Damaged in Transit">
        <ol className="list-decimal pl-5 space-y-1">
          <li>Do <strong>NOT</strong> accept visibly damaged delivery — write &quot;Refused — Damaged&quot; on receipt</li>
          <li>Or, if already accepted: photograph damage immediately</li>
          <li>Contact us within <strong>24 hours</strong> at <a href="mailto:renwellsmattress@gmail.com" className="text-[#0097B2] hover:underline">renwellsmattress@gmail.com</a></li>
          <li>We will arrange replacement or refund at no cost to you</li>
        </ol>
      </Section>

      <Section title="7. Cash on Delivery (COD)">
        <p>COD is available for select pin codes and order values. COD orders may have an additional handling charge displayed at checkout.</p>
      </Section>

      <Section title="8. Contact for Shipping">
        <ul className="list-disc pl-5 space-y-1">
          <li>Email: <a href="mailto:renwellsmattress@gmail.com" className="text-[#0097B2] hover:underline">renwellsmattress@gmail.com</a></li>
          <li>WhatsApp: <a href="https://wa.me/919723928016" target="_blank" rel="noopener noreferrer" className="text-[#0097B2] hover:underline">+91 97239 28016</a></li>
          <li>Phone: <a href="tel:+919978729038" className="text-[#0097B2] hover:underline">+91 99787 29038</a></li>
          <li>Support: Monday–Saturday, 9:00 AM – 7:00 PM IST</li>
        </ul>
      </Section>

      <div className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap gap-4 text-sm">
        <Link href="/privacy-policy" className="text-[#0097B2] hover:underline">Privacy Policy</Link>
        <Link href="/terms-conditions" className="text-[#0097B2] hover:underline">Terms &amp; Conditions</Link>
        <Link href="/return-refund-policy" className="text-[#0097B2] hover:underline">Return &amp; Refund Policy</Link>
      </div>
    </div>
  );
}
