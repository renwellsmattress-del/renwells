export interface StandardSizeOption {
  code: string;
  label: string;
  widthInches: number;
  lengthInches: number;
  dimensionsText: string;
  sqFt: number;
}

export const STANDARD_MATTRESS_SIZES: StandardSizeOption[] = [
  { code: '30x72', label: 'Single (30 × 72)', widthInches: 30, lengthInches: 72, dimensionsText: '30 × 72 in', sqFt: 15 },
  { code: '36x72', label: 'Single Large (36 × 72)', widthInches: 36, lengthInches: 72, dimensionsText: '36 × 72 in', sqFt: 18 },
  { code: '48x72', label: 'Double (48 × 72)', widthInches: 48, lengthInches: 72, dimensionsText: '48 × 72 in', sqFt: 24 },
  { code: '60x72', label: 'Queen (60 × 72)', widthInches: 60, lengthInches: 72, dimensionsText: '60 × 72 in', sqFt: 30 },
  { code: '72x72', label: 'King (72 × 72)', widthInches: 72, lengthInches: 72, dimensionsText: '72 × 72 in', sqFt: 36 },
  { code: '60x78', label: 'Queen Long (60 × 78)', widthInches: 60, lengthInches: 78, dimensionsText: '60 × 78 in', sqFt: 32.5 },
  { code: '72x78', label: 'King Long (72 × 78)', widthInches: 72, lengthInches: 78, dimensionsText: '72 × 78 in', sqFt: 39 },
  { code: '72x84', label: 'Super King (72 × 84)', widthInches: 72, lengthInches: 84, dimensionsText: '72 × 84 in', sqFt: 42 },
];

export interface ThicknessRateRule {
  thickness: string;
  ratePerSqFt: number;
}

/**
 * Authoritative Renwells rate list (₹ per sq. ft.) mapped by category slug or product slug.
 */
export const CATEGORY_RATE_RULES: Record<string, { warranty: string; rates: ThicknessRateRule[] }> = {
  'pu-foam-mattress': {
    warranty: '5 Years Guarantee',
    rates: [
      { thickness: '4 inch', ratePerSqFt: 200 },
      { thickness: '5 inch', ratePerSqFt: 260 },
      { thickness: '6 inch', ratePerSqFt: 300 },
    ],
  },
  'latex-mattress': {
    warranty: 'Lifetime Guarantee',
    rates: [
      { thickness: '6 inch', ratePerSqFt: 650 },
      { thickness: '8 inch', ratePerSqFt: 850 },
    ],
  },
  'memory-foam-mattress': {
    warranty: '10 Years Guarantee',
    rates: [{ thickness: '6 inch', ratePerSqFt: 480 }],
  },
  'pocket-spring-mattress': {
    warranty: '10 Years Guarantee',
    rates: [{ thickness: '8 inch', ratePerSqFt: 400 }],
  },
  'hotel-mattress': {
    warranty: '10 Years Guarantee',
    rates: [{ thickness: '8 inch', ratePerSqFt: 360 }],
  },
};

export function calculateSqFt(lengthInches: number, widthInches: number): number {
  if (!Number.isFinite(lengthInches) || !Number.isFinite(widthInches)) return 0;
  if (lengthInches <= 0 || widthInches <= 0) return 0;
  return Number(((lengthInches * widthInches) / 144).toFixed(2));
}

export function parseDimensionsInches(text?: string | null): { dimA: number; dimB: number } | null {
  if (!text) return null;
  const match = text.match(/(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)/i);
  if (!match) return null;
  const dimA = Number(match[1]);
  const dimB = Number(match[2]);
  if (!Number.isFinite(dimA) || !Number.isFinite(dimB) || dimA <= 0 || dimB <= 0) return null;
  return { dimA, dimB };
}

/**
 * Derives the per-sq-ft rate for a variant or category+thickness.
 */
export function getVariantRatePerSqFt(params: {
  categorySlug?: string;
  thickness?: string;
  dimensionsInches?: string;
  sellingPrice?: number;
}): number | null {
  const { categorySlug, thickness, dimensionsInches, sellingPrice } = params;
  const normThickness = (thickness || '').trim().toLowerCase();

  if (categorySlug && CATEGORY_RATE_RULES[categorySlug]) {
    const rule = CATEGORY_RATE_RULES[categorySlug].rates.find(
      (r) => r.thickness.toLowerCase() === normThickness
    );
    if (rule) return rule.ratePerSqFt;
  }

  // Fallback: derive from standard dimensions if sellingPrice is known
  const parsed = parseDimensionsInches(dimensionsInches);
  if (parsed && sellingPrice && sellingPrice > 0) {
    const sqFt = calculateSqFt(parsed.dimA, parsed.dimB);
    if (sqFt > 0) return Math.round(sellingPrice / sqFt);
  }

  return null;
}

export function calculatePriceFromDimensions(
  lengthInches: number,
  widthInches: number,
  ratePerSqFt: number
): { sqFt: number; sellingPrice: number; mrp: number } {
  const sqFt = calculateSqFt(lengthInches, widthInches);
  const sellingPrice = Math.round(sqFt * ratePerSqFt);
  const mrp = Math.round(sellingPrice * 1.2);
  return { sqFt, sellingPrice, mrp };
}
