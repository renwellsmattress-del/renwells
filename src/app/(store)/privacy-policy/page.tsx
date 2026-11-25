import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | Renwells Mattress',
  description: 'Read our privacy policy to understand how Renwells Enterprise LLP collects, uses, and protects your personal information.',
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="text-xl font-bold text-slate-900 mb-3">{title}</h2>
      <div className="text-slate-600 space-y-3 leading-relaxed">{children}</div>
    </section>
  );
}

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Breadcrumb */}
      <nav className="text-sm text-slate-500 mb-8 flex items-center gap-2">
        <Link href="/" className="hover:text-[#0097B2]">Home</Link>
        <span>›</span>
        <span className="text-slate-800">Privacy Policy</span>
      </nav>

      {/* Header */}
      <div className="mb-10 pb-6 border-b border-slate-200">
        <h1 className="text-3xl font-black text-slate-900 mb-2">Privacy Policy</h1>
        <p className="text-sm text-slate-500">
          Last updated: <strong>November 2026</strong> · Effective from: <strong>1 January 2025</strong>
        </p>
        <p className="mt-3 text-slate-600">
          This Privacy Policy describes how <strong>Renwells Enterprise LLP</strong> ("we," "us," or "Renwells Mattress") collects, uses, and protects your personal information when you visit our website at <strong>renwellsmattress.com</strong> or contact us through any channel.
        </p>
      </div>

      <Section title="1. Information We Collect">
        <p><strong>Personal Identification Information:</strong> Name, email address, phone number, and delivery address when you place an order or register an account.</p>
        <p><strong>Payment Information:</strong> We do not store your card details. Payments are processed securely through Razorpay. We only receive a payment confirmation token.</p>
        <p><strong>Usage Data:</strong> Pages visited, time spent, clicks, and browser/device information collected via Google Analytics (anonymised).</p>
        <p><strong>Communication Data:</strong> Messages sent via our contact form, WhatsApp, email, or phone enquiries.</p>
        <p><strong>Cookies:</strong> Session cookies for cart management, and analytics cookies (you may opt out in browser settings).</p>
      </Section>

      <Section title="2. How We Use Your Information">
        <ul className="list-disc pl-5 space-y-1">
          <li>Processing and fulfilling your orders and communicating order status</li>
          <li>Responding to your enquiries and after-sales support</li>
          <li>Sending transactional emails (order confirmations, shipping updates)</li>
          <li>Improving our website, products, and services</li>
          <li>Sending promotional offers only if you have opted in (you can unsubscribe anytime)</li>
          <li>Complying with legal obligations under Indian law</li>
        </ul>
      </Section>

      <Section title="3. Sharing Your Information">
        <p>We do <strong>not</strong> sell, trade, or rent your personal information to third parties. We may share data with:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Delivery partners</strong> (Delhivery, BlueDart, etc.) — name, address, and phone for order delivery</li>
          <li><strong>Razorpay</strong> — payment processing under their own Privacy Policy</li>
          <li><strong>Google Analytics</strong> — anonymised usage analytics</li>
          <li><strong>Legal authorities</strong> — if required by law, court order, or government request</li>
        </ul>
      </Section>

      <Section title="4. Data Retention">
        <p>We retain your order and account data for 7 years as required by Indian GST and accounting regulations. You may request deletion of your account data (excluding mandatory financial records) by emailing us.</p>
      </Section>

      <Section title="5. Your Rights">
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Access:</strong> Request a copy of your personal data we hold</li>
          <li><strong>Correction:</strong> Update incorrect or outdated information</li>
          <li><strong>Deletion:</strong> Request erasure of data where legally permitted</li>
          <li><strong>Opt-out:</strong> Unsubscribe from marketing communications at any time</li>
        </ul>
        <p>To exercise any of these rights, email us at <a href="mailto:renwellsmattress@gmail.com" className="text-[#0097B2] hover:underline">renwellsmattress@gmail.com</a>.</p>
      </Section>

      <Section title="6. Security">
        <p>We implement industry-standard security measures including SSL/TLS encryption, secure password hashing, and restricted data access. While we take every precaution, no internet transmission is 100% secure.</p>
      </Section>

      <Section title="7. Children's Privacy">
        <p>Our website is not intended for children under 13 years of age. We do not knowingly collect personal information from minors.</p>
      </Section>

      <Section title="8. Changes to This Policy">
        <p>We may update this policy periodically. Changes will be posted on this page with an updated effective date. Continued use of our services after updates constitutes acceptance of the new policy.</p>
      </Section>

      <Section title="9. Contact Us">
        <p>For privacy-related queries:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Email:</strong> <a href="mailto:renwellsmattress@gmail.com" className="text-[#0097B2] hover:underline">renwellsmattress@gmail.com</a></li>
          <li><strong>Phone:</strong> <a href="tel:+919723928016" className="text-[#0097B2] hover:underline">+91 97239 28016</a></li>
          <li><strong>Address:</strong> Plot No. 7, New Amin State, Gujarat Wagh Bridge, Suresh Farm Road, Gulbai Nagar, Baherampura, Ahmedabad, Gujarat 380022</li>
        </ul>
      </Section>

      <div className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap gap-4 text-sm">
        <Link href="/terms-conditions" className="text-[#0097B2] hover:underline">Terms & Conditions</Link>
        <Link href="/return-refund-policy" className="text-[#0097B2] hover:underline">Return & Refund Policy</Link>
        <Link href="/shipping-policy" className="text-[#0097B2] hover:underline">Shipping Policy</Link>
      </div>
    </div>
  );
}
