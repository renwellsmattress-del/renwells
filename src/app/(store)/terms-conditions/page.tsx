import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms & Conditions | Renwells Mattress',
  description: 'Read the Terms and Conditions governing your use of the Renwells Mattress website and purchase of our products.',
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="text-xl font-bold text-slate-900 mb-3">{title}</h2>
      <div className="text-slate-600 space-y-3 leading-relaxed">{children}</div>
    </section>
  );
}

export default function TermsConditionsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <nav className="text-sm text-slate-500 mb-8 flex items-center gap-2">
        <Link href="/" className="hover:text-[#0097B2]">Home</Link>
        <span>›</span>
        <span className="text-slate-800">Terms & Conditions</span>
      </nav>

      <div className="mb-10 pb-6 border-b border-slate-200">
        <h1 className="text-3xl font-black text-slate-900 mb-2">Terms & Conditions</h1>
        <p className="text-sm text-slate-500">Last updated: <strong>November 2026</strong></p>
        <p className="mt-3 text-slate-600">
          By accessing and using the Renwells Mattress website and placing orders, you agree to be bound by these Terms and Conditions. Please read them carefully.
        </p>
      </div>

      <Section title="1. About Us">
        <p><strong>Renwells Enterprise LLP</strong> ("Company") is a limited liability partnership registered in India, operating under the brand name <strong>Renwells Mattress</strong>. Our registered office is at Plot No. 7, New Amin State, Baherampura, Ahmedabad, Gujarat 380022.</p>
      </Section>

      <Section title="2. Eligibility">
        <p>You must be at least 18 years of age to place an order on our website. By using this site, you represent and warrant that you meet this requirement. We reserve the right to refuse service to anyone at our discretion.</p>
      </Section>

      <Section title="3. Products and Pricing">
        <p>All prices are listed in Indian Rupees (₹) and are inclusive of applicable taxes (GST). Prices are subject to change without notice. Product images are for illustrative purposes; actual products may vary slightly in appearance.</p>
        <p>We reserve the right to cancel orders where pricing errors have occurred, with full refund to the customer.</p>
      </Section>

      <Section title="4. Orders and Acceptance">
        <p>Placing an order constitutes an offer to purchase. We reserve the right to accept or decline any order. Your order is confirmed when you receive an order confirmation email/SMS from us. Manufacture-to-order items may take additional lead time, which will be communicated at checkout.</p>
      </Section>

      <Section title="5. Payment">
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Online payment</strong> via Razorpay (UPI, credit/debit cards, net banking, wallets)</li>
          <li><strong>Cash on Delivery (COD)</strong> — available for select pin codes and order values</li>
        </ul>
        <p>We do not store payment card details. All online transactions are secured by Razorpay's PCI-DSS-compliant platform.</p>
      </Section>

      <Section title="6. Delivery">
        <p>We deliver across India. Delivery timelines are estimates and may vary due to logistics, remote locations, or force majeure events. Risk of loss passes to you upon delivery. Please refer to our <Link href="/shipping-policy" className="text-[#0097B2] hover:underline">Shipping Policy</Link> for complete details.</p>
      </Section>

      <Section title="7. Returns and Refunds">
        <p>Our return policy allows returns within 7 days of delivery for manufacturing defects. Custom-sized mattresses and pillows are non-returnable unless defective. Please refer to our <Link href="/return-refund-policy" className="text-[#0097B2] hover:underline">Return & Refund Policy</Link> for full details.</p>
      </Section>

      <Section title="8. Intellectual Property">
        <p>All content on this website — including the Renwells Mattress logo, product images, text, and designs — is the intellectual property of Renwells Enterprise LLP and is protected under applicable Indian and international copyright laws. Unauthorised reproduction or use is prohibited.</p>
      </Section>

      <Section title="9. Limitation of Liability">
        <p>To the maximum extent permitted by law, Renwells Enterprise LLP shall not be liable for any indirect, incidental, special, or consequential damages arising from the use of our products or services. Our liability is limited to the purchase price of the specific product/order in question.</p>
      </Section>

      <Section title="10. Warranty">
        <p>Our mattresses carry a manufacturer's warranty against defects in materials and workmanship. Warranty period varies by product (stated on product pages). Warranty is voided by misuse, water damage, improper cleaning, or structural modifications.</p>
      </Section>

      <Section title="11. Governing Law">
        <p>These terms shall be governed by and construed in accordance with the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts of Ahmedabad, Gujarat.</p>
      </Section>

      <Section title="12. Changes to Terms">
        <p>We reserve the right to modify these Terms at any time. Continued use of the website after changes constitutes acceptance of the revised Terms.</p>
      </Section>

      <Section title="13. Contact">
        <p>For any queries regarding these Terms, contact us at:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Email: <a href="mailto:renwellsmattress@gmail.com" className="text-[#0097B2] hover:underline">renwellsmattress@gmail.com</a></li>
          <li>Phone: <a href="tel:+919723928016" className="text-[#0097B2] hover:underline">+91 97239 28016</a></li>
        </ul>
      </Section>

      <div className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap gap-4 text-sm">
        <Link href="/privacy-policy" className="text-[#0097B2] hover:underline">Privacy Policy</Link>
        <Link href="/return-refund-policy" className="text-[#0097B2] hover:underline">Return & Refund Policy</Link>
        <Link href="/shipping-policy" className="text-[#0097B2] hover:underline">Shipping Policy</Link>
      </div>
    </div>
  );
}
