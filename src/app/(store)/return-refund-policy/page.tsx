import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Return & Refund Policy | Renwells Mattress',
  description: 'Understand our 7-day return window, eligibility criteria, and refund process for Renwells Mattress products.',
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="text-xl font-bold text-slate-900 mb-3">{title}</h2>
      <div className="text-slate-600 space-y-3 leading-relaxed">{children}</div>
    </section>
  );
}

function InfoBox({ type, children }: { type: 'tip' | 'note' | 'warning'; children: React.ReactNode }) {
  const styles = {
    tip: 'bg-green-50 border-l-4 border-green-500 text-green-800',
    note: 'bg-blue-50 border-l-4 border-blue-500 text-blue-800',
    warning: 'bg-amber-50 border-l-4 border-amber-500 text-amber-800',
  };
  return <div className={`p-4 rounded-r-xl text-sm ${styles[type]}`}>{children}</div>;
}

export default function ReturnRefundPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <nav className="text-sm text-slate-500 mb-8 flex items-center gap-2">
        <Link href="/" className="hover:text-[#0097B2]">Home</Link>
        <span>›</span>
        <span className="text-slate-800">Return & Refund Policy</span>
      </nav>

      <div className="mb-10 pb-6 border-b border-slate-200">
        <h1 className="text-3xl font-black text-slate-900 mb-2">Return & Refund Policy</h1>
        <p className="text-sm text-slate-500">Last updated: <strong>November 2026</strong></p>
        <p className="mt-3 text-slate-600">
          At Renwells Mattress, we stand behind the quality of every product we manufacture. If you receive a product with a manufacturing defect, we will make it right.
        </p>
      </div>

      <Section title="1. Return Eligibility Window">
        <InfoBox type="tip">
          <strong>7-day return window</strong> — returns must be initiated within 7 days of delivery.
        </InfoBox>
        <p>To be eligible for a return:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>The product must have a verifiable <strong>manufacturing defect</strong> (sagging, broken springs, torn fabric, structural failure)</li>
          <li>The product must be <strong>unused</strong> and in its original packaging (or repackaged appropriately)</li>
          <li>The order number and proof of purchase must be provided</li>
          <li>Return request must be made within <strong>7 days</strong> of the delivery date</li>
        </ul>
      </Section>

      <Section title="2. Non-Returnable Items">
        <InfoBox type="warning">
          Please review the non-returnable items list before placing your order.
        </InfoBox>
        <p>The following items <strong>cannot</strong> be returned:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Custom-sized mattresses</strong> — any mattress ordered in a non-standard or custom dimension</li>
          <li>Products that have been <strong>used, soiled, or stained</strong></li>
          <li>Items damaged due to <strong>improper use, water exposure, or mishandling</strong></li>
          <li>Products with removed/tampered <strong>tags or labels</strong></li>
          <li>Pillows and accessories (hygiene products) unless defective in original sealed packaging</li>
          <li>Products purchased during <strong>clearance or final sale</strong></li>
        </ul>
      </Section>

      <Section title="3. How to Initiate a Return">
        <ol className="list-decimal pl-5 space-y-2">
          <li>
            <strong>Contact us within 7 days:</strong> Email <a href="mailto:renwellsmattress@gmail.com" className="text-[#0097B2] hover:underline">renwellsmattress@gmail.com</a> or WhatsApp <a href="https://wa.me/919723928016" target="_blank" rel="noopener noreferrer" className="text-[#0097B2] hover:underline">+91 97239 28016</a>
          </li>
          <li>
            <strong>Provide details:</strong> Order number, photos/videos of the defect, and a brief description of the issue
          </li>
          <li>
            <strong>Inspection approval:</strong> Our quality team will review and approve the return within 48 business hours
          </li>
          <li>
            <strong>Pickup arrangement:</strong> We will arrange a reverse pickup at no cost to you (for defective products)
          </li>
          <li>
            <strong>Inspection at our facility:</strong> We inspect the returned item within 3–5 business days of receipt
          </li>
          <li>
            <strong>Resolution:</strong> Replacement or refund will be processed within 7–10 business days of approval
          </li>
        </ol>
      </Section>

      <Section title="4. Refund Process">
        <p>Once your return is approved and the item inspected:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Online payments (Razorpay):</strong> Refund to original payment method within 7–10 business days</li>
          <li><strong>Cash on Delivery:</strong> Refund via bank transfer (NEFT/IMPS) within 10–14 business days — please provide your bank account details</li>
        </ul>
        <InfoBox type="note">
          Shipping charges are non-refundable unless the return is due to our error or a defective product.
        </InfoBox>
      </Section>

      <Section title="5. Exchanges">
        <p>We offer exchanges for defective products. If the same product is unavailable, we will offer a replacement of equivalent value or a full refund. Exchange requests follow the same process as returns.</p>
      </Section>

      <Section title="6. Warranty Claims">
        <p>Mattresses carry a manufacturer's warranty (see product page for duration). Warranty claims for defects arising after 7 days but within the warranty period will be handled through our service team. We will repair, replace, or refund at our discretion.</p>
        <p>Warranty is void if:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>The mattress is used without a proper base/bed frame support</li>
          <li>Damage from water, fire, insects, or animals</li>
          <li>Damage from jumping on the mattress or structural abuse</li>
          <li>Normal wear and tear (body impressions within 1.5 inches are normal)</li>
        </ul>
      </Section>

      <Section title="7. Contact for Returns">
        <ul className="list-disc pl-5 space-y-1">
          <li>Email: <a href="mailto:renwellsmattress@gmail.com" className="text-[#0097B2] hover:underline">renwellsmattress@gmail.com</a></li>
          <li>WhatsApp: <a href="https://wa.me/919723928016" target="_blank" rel="noopener noreferrer" className="text-[#0097B2] hover:underline">+91 97239 28016</a></li>
          <li>Phone: <a href="tel:+919978729038" className="text-[#0097B2] hover:underline">+91 99787 29038</a></li>
          <li>Support hours: Monday–Saturday, 9:00 AM – 7:00 PM IST</li>
        </ul>
      </Section>

      <div className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap gap-4 text-sm">
        <Link href="/privacy-policy" className="text-[#0097B2] hover:underline">Privacy Policy</Link>
        <Link href="/terms-conditions" className="text-[#0097B2] hover:underline">Terms & Conditions</Link>
        <Link href="/shipping-policy" className="text-[#0097B2] hover:underline">Shipping Policy</Link>
      </div>
    </div>
  );
}
