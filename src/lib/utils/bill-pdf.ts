import { jsPDF } from 'jspdf';
import type { GstBill } from '@/lib/db/bills';

const COMPANY = {
  gstin: '24ABKFR6426L1ZS',
  legalName: 'RENWELLS ENTERPRISE LLP',
  brandName: 'RENWELLS MATTRESS',
  address:
    '15/1-15/2 Paiki, Plot 7 Paiki A, Suez Farm Road, Pirana, Opp. Gujarat Weight Bridge, Behrampura, Ahmedabad, Gujarat - 380022',
  phone: '+91 97239 28016 / +91 99787 29038',
  email: 'info@renwellsmattress.com',
  website: 'www.renwellsmattress.com',
};

function formatRs(n: number): string {
  return `Rs. ${Number(n || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

function numberToIndianWords(num: number): string {
  const n = Math.round(num);
  if (n === 0) return 'Zero Rupees Only';
  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function twoDigits(v: number): string {
    if (v < 20) return ones[v];
    return `${tens[Math.floor(v / 10)]}${v % 10 ? ' ' + ones[v % 10] : ''}`.trim();
  }

  function threeDigits(v: number): string {
    const h = Math.floor(v / 100);
    const rem = v % 100;
    return `${h ? ones[h] + ' Hundred ' : ''}${rem ? twoDigits(rem) : ''}`.trim();
  }

  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;

  const parts: string[] = [];
  if (crore) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rest) parts.push(threeDigits(rest));

  return `${parts.join(' ').trim()} Rupees Only`;
}

async function loadLogoBase64(): Promise<string | null> {
  try {
    const res = await fetch('/logo.png');
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function downloadBillA5Pdf(bill: GstBill): Promise<void> {
  // Exact A5 Portrait: 148mm x 210mm
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' });
  const pageW = 148;
  const pageH = 210;
  const margin = 7;
  const contentW = pageW - margin * 2;
  const isEstimate = bill.bill_type === 'estimate';

  // Top Colourful Header Band
  doc.setFillColor(30, 41, 59); // #1E293B
  doc.rect(0, 0, pageW, 29, 'F');
  doc.setFillColor(0, 151, 178); // #0097B2
  doc.rect(0, 27, pageW, 2.5, 'F');

  // Logo inside white rounded pill
  const logoData = await loadLogoBase64();
  if (logoData) {
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(margin, 4, 24, 13, 2, 2, 'F');
    doc.addImage(logoData, 'PNG', margin + 1.5, 5, 21, 11);
  }

  // Company Title & GSTIN
  const textX = logoData ? margin + 27 : margin;
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(COMPANY.legalName, textX, 8.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(203, 213, 225);
  const addrLines = doc.splitTextToSize(COMPANY.address, 74);
  doc.text(addrLines, textX, 12.2);
  doc.setTextColor(103, 232, 249);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.text(`GSTIN: ${COMPANY.gstin}  |  Ph: ${COMPANY.phone}`, textX, 24.5);

  // Document Type Badge (Right side)
  if (isEstimate) {
    doc.setFillColor(200, 30, 110); // #C81E6E
  } else {
    doc.setFillColor(0, 151, 178); // #0097B2
  }
  doc.roundedRect(pageW - margin - 32, 4.5, 32, 8.5, 1.5, 1.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.text(isEstimate ? 'ESTIMATE' : 'TAX INVOICE', pageW - margin - 16, 10, { align: 'center' });

  doc.setFontSize(6.5);
  doc.setTextColor(226, 232, 240);
  doc.text(isEstimate ? 'Quotation / Proforma' : 'Original for Recipient', pageW - margin - 16, 16, {
    align: 'center',
  });

  // Bill To & Invoice Meta Cards
  let y = 33;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, 80, 24, 2, 2, 'FD');
  doc.roundedRect(margin + 82, y, contentW - 82, 24, 2, 2, 'FD');

  // Left card: Customer
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(0, 151, 178);
  doc.text(isEstimate ? 'ESTIMATE TO:' : 'BILL TO:', margin + 3, y + 4.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(15, 23, 42);
  doc.text(bill.customer_name || 'Walk-in Customer', margin + 3, y + 9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Ph: ${bill.customer_phone}`, margin + 3, y + 13);
  if (bill.customer_address) {
    const custAddr = doc.splitTextToSize(bill.customer_address, 74).slice(0, 2);
    doc.text(custAddr, margin + 3, y + 16.5);
  }
  if (bill.customer_gstin) {
    doc.setFont('helvetica', 'bold');
    doc.text(`Customer GSTIN: ${bill.customer_gstin}`, margin + 3, y + 22.5);
  }

  // Right card: Bill Number & Date
  const rx = margin + 84.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  doc.text(isEstimate ? 'ESTIMATE NO:' : 'INVOICE NO:', rx, y + 4.5);
  doc.setFontSize(8.2);
  doc.setTextColor(15, 23, 42);
  doc.text(bill.bill_number, rx, y + 8.5);

  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  doc.text('DATE:', rx, y + 13);
  doc.setTextColor(15, 23, 42);
  doc.text(bill.bill_date, rx + 11, y + 13);

  doc.setTextColor(100, 116, 139);
  doc.text('SUPPLY:', rx, y + 17);
  doc.setTextColor(15, 23, 42);
  doc.text(bill.place_of_supply || '24-Gujarat', rx + 14, y + 17);

  doc.setTextColor(100, 116, 139);
  doc.text('STATUS:', rx, y + 21.5);
  if (bill.payment_status === 'paid') doc.setTextColor(5, 150, 105);
  else if (bill.payment_status === 'partial') doc.setTextColor(217, 119, 6);
  else doc.setTextColor(220, 38, 38);
  doc.text(bill.payment_status.toUpperCase(), rx + 14, y + 21.5);

  // Table Header
  y = 60.5;
  doc.setFillColor(0, 151, 178);
  doc.roundedRect(margin, y, contentW, 7, 1, 1, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);

  const cols = {
    idx: margin + 2,
    desc: margin + 8,
    guar: margin + 62,
    hsn: margin + 84,
    qty: margin + 96,
    gst: margin + 108,
    amt: margin + contentW - 2,
  };

  doc.text('#', cols.idx, y + 4.7);
  doc.text('ITEM / SIZE / THICKNESS', cols.desc, y + 4.7);
  doc.text('GUARANTEE', cols.guar, y + 4.7);
  doc.text('HSN', cols.hsn, y + 4.7);
  doc.text('QTY', cols.qty, y + 4.7);
  doc.text('GST', cols.gst, y + 4.7);
  doc.text('AMOUNT', cols.amt, y + 4.7, { align: 'right' });

  y += 8.5;

  // Table Rows
  bill.items.forEach((item, i) => {
    if (y > pageH - 58) {
      doc.addPage('a5', 'portrait');
      y = 12;
    }
    if (i % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y - 1.5, contentW, 10.5, 'F');
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(15, 23, 42);
    doc.text(String(i + 1), cols.idx, y + 2.5);

    const titleLines = doc.splitTextToSize(item.product_name, 52);
    doc.text(titleLines[0], cols.desc, y + 2.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6);
    doc.setTextColor(71, 85, 105);
    const meta = [
      item.size_inches,
      item.thickness,
      item.sq_ft > 0 ? `${item.sq_ft} sq.ft @ Rs.${item.rate_per_sq_ft}` : '',
    ]
      .filter(Boolean)
      .join(' • ');
    doc.text(doc.splitTextToSize(meta, 52)[0] || '', cols.desc, y + 6.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.2);
    doc.setTextColor(200, 30, 110);
    doc.text(doc.splitTextToSize(item.guarantee || 'Standard', 21)[0], cols.guar, y + 4);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(item.hsn_code || '9404', cols.hsn, y + 4);
    doc.text(String(item.quantity), cols.qty + 2, y + 4);
    doc.text(`${item.gst_rate}%`, cols.gst, y + 4);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(15, 23, 42);
    doc.text(formatRs(item.line_total), cols.amt, y + 4, { align: 'right' });

    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y + 9, margin + contentW, y + 9);
    y += 10.5;
  });

  // Summary & Totals Section
  y = Math.max(y + 3, pageH - 64);
  if (y > pageH - 55) {
    doc.addPage('a5', 'portrait');
    y = 14;
  }

  // Left: Amount in words & Payment Info
  doc.setFillColor(240, 253, 255);
  doc.setDrawColor(186, 230, 253);
  doc.roundedRect(margin, y, 76, 30, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.2);
  doc.setTextColor(0, 122, 145);
  doc.text('AMOUNT IN WORDS:', margin + 3, y + 4.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(15, 23, 42);
  const words = doc.splitTextToSize(numberToIndianWords(bill.grand_total), 70);
  doc.text(words, margin + 3, y + 8.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  doc.setTextColor(71, 85, 105);
  doc.text(`Payment Mode: ${bill.payment_method}  |  Paid: ${formatRs(bill.paid_amount)}`, margin + 3, y + 19);
  const balance = Math.max(0, bill.grand_total - bill.paid_amount);
  doc.setFont('helvetica', 'bold');
  doc.text(`Balance Due: ${formatRs(balance)}`, margin + 3, y + 23.5);
  if (bill.notes) {
    doc.setFont('helvetica', 'normal');
    doc.text(doc.splitTextToSize(`Note: ${bill.notes}`, 70)[0], margin + 3, y + 27.5);
  }

  // Right: Tax & Grand Total Box
  const tx = margin + 78;
  const tw = contentW - 78;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(tx, y, tw, 30, 2, 2, 'FD');

  let ty = y + 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Taxable Value:', tx + 2.5, ty);
  doc.text(formatRs(bill.taxable_amount), tx + tw - 2.5, ty, { align: 'right' });

  if (bill.discount_amount > 0) {
    ty += 4;
    doc.text('Discount:', tx + 2.5, ty);
    doc.text(`-${formatRs(bill.discount_amount)}`, tx + tw - 2.5, ty, { align: 'right' });
  }

  if (bill.is_igst) {
    ty += 4;
    doc.text('IGST:', tx + 2.5, ty);
    doc.text(formatRs(bill.igst_amount), tx + tw - 2.5, ty, { align: 'right' });
  } else {
    ty += 4;
    doc.text('CGST:', tx + 2.5, ty);
    doc.text(formatRs(bill.cgst_amount), tx + tw - 2.5, ty, { align: 'right' });
    ty += 4;
    doc.text('SGST:', tx + 2.5, ty);
    doc.text(formatRs(bill.sgst_amount), tx + tw - 2.5, ty, { align: 'right' });
  }

  // Grand Total Colorful Bar
  doc.setFillColor(30, 41, 59);
  doc.roundedRect(tx, y + 21, tw, 9, 1.5, 1.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.text('GRAND TOTAL', tx + 2.5, y + 26.8);
  doc.setTextColor(103, 232, 249);
  doc.setFontSize(8.8);
  doc.text(formatRs(bill.grand_total), tx + tw - 2.5, y + 26.8, { align: 'right' });

  // Footer Terms & Signatory
  const fy = y + 34;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6);
  doc.setTextColor(100, 116, 139);
  doc.text('TERMS & GUARANTEE:', margin, fy);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(5.8);
  const termLines = doc.splitTextToSize(bill.terms || '', 84).slice(0, 3);
  doc.text(termLines, margin, fy + 3.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(15, 23, 42);
  doc.text(`For, ${COMPANY.legalName}`, pageW - margin, fy + 2, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  doc.setTextColor(100, 116, 139);
  doc.text('Authorized Signatory', pageW - margin, fy + 13, { align: 'right' });

  // Bottom Color Strip
  doc.setFillColor(0, 151, 178);
  doc.rect(0, pageH - 4, pageW, 4, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(5.8);
  doc.text(
    `Thank you for choosing ${COMPANY.brandName}  •  ${COMPANY.website}`,
    pageW / 2,
    pageH - 1.3,
    { align: 'center' }
  );

  doc.save(`${bill.slug || bill.bill_number}.pdf`);
}
