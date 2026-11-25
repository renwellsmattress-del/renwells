import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseAdminClient } from '@/lib/supabase/server';
import { createInitialSeedSnapshot } from './seed-data';
import type {
  Banner,
  BlogPost,
  Category,
  Coupon,
  DatabaseSnapshot,
  FollowUp,
  Lead,
  Order,
  OrderItem,
  OrderStatus,
  PaymentStatus,
  PaymentTransaction,
  Product,
  ProductImage,
  ProductVariant,
  ProductWithDetails,
  Profile,
  Review,
  ServiceablePincode,
  ShippingRule,
  WebsiteSettings,
} from '@/types/database';

const DATA_DIR = path.join(process.cwd(), '.data');
const STORE_FILE = path.join(DATA_DIR, 'renwells-store.json');

function ensureLocalStore(): DatabaseSnapshot {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_FILE)) {
    const initial = createInitialSeedSnapshot();
    fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf-8');
    return JSON.parse(raw) as DatabaseSnapshot;
  } catch {
    const initial = createInitialSeedSnapshot();
    fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
}

function saveLocalStore(snapshot: DatabaseSnapshot) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${STORE_FILE}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(snapshot, null, 2), 'utf-8');
  fs.renameSync(tmpFile, STORE_FILE);
}

export function getStorageMode(): 'supabase' | 'local_demo' {
  return isSupabaseConfigured() ? 'supabase' : 'local_demo';
}

function enrichProducts(
  products: Product[],
  categories: Category[],
  images: ProductImage[],
  variants: ProductVariant[]
): ProductWithDetails[] {
  const catMap = new Map(categories.map((c) => [c.id, c]));
  return products.map((p) => ({
    ...p,
    category: catMap.get(p.category_id),
    images: images
      .filter((img) => img.product_id === p.id)
      .sort((a, b) => a.display_order - b.display_order),
    variants: variants.filter((v) => v.product_id === p.id),
  }));
}

export const db = {
  // ---------------- SETTINGS ----------------
  async getSettings(): Promise<WebsiteSettings> {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      const { data } = await admin.from('website_settings').select('key, value');
      const defaults = createInitialSeedSnapshot().website_settings;
      if (!data || data.length === 0) return defaults;
      const general = data.find((r) => r.key === 'general')?.value;
      const seo = data.find((r) => r.key === 'seo')?.value;
      return {
        general: { ...defaults.general, ...(general || {}) },
        seo: { ...defaults.seo, ...(seo || {}) },
      };
    }
    return ensureLocalStore().website_settings;
  },

  async updateSettings(
    section: 'general' | 'seo',
    value: Record<string, unknown>
  ): Promise<WebsiteSettings> {
    const current = await this.getSettings();
    const updatedSection = { ...current[section], ...value };
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      await admin
        .from('website_settings')
        .upsert({ key: section, value: updatedSection, updated_at: new Date().toISOString() });
      return this.getSettings();
    }
    const store = ensureLocalStore();
    store.website_settings = {
      ...store.website_settings,
      [section]: updatedSection,
    };
    saveLocalStore(store);
    return store.website_settings;
  },

  // ---------------- BANNERS ----------------
  async getBanners(onlyActive = false): Promise<Banner[]> {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      let q = admin.from('banners').select('*').order('display_order', { ascending: true });
      if (onlyActive) q = q.eq('is_active', true);
      const { data } = await q;
      return (data || []) as Banner[];
    }
    const items = ensureLocalStore().banners;
    return (onlyActive ? items.filter((b) => b.is_active) : items).sort(
      (a, b) => a.display_order - b.display_order
    );
  },

  async upsertBanner(input: Partial<Banner> & { title: string; image_url: string }): Promise<Banner> {
    const now = new Date().toISOString();
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      if (input.id) {
        const { data, error } = await admin
          .from('banners')
          .update(input)
          .eq('id', input.id)
          .select()
          .single();
        if (error) throw new Error(error.message);
        return data as Banner;
      }
      const { data, error } = await admin.from('banners').insert(input).select().single();
      if (error) throw new Error(error.message);
      return data as Banner;
    }
    const store = ensureLocalStore();
    if (input.id) {
      const idx = store.banners.findIndex((b) => b.id === input.id);
      if (idx >= 0) {
        store.banners[idx] = { ...store.banners[idx], ...input };
        saveLocalStore(store);
        return store.banners[idx];
      }
    }
    const created: Banner = {
      id: crypto.randomUUID(),
      title: input.title,
      subtitle: input.subtitle || '',
      cta_primary_text: input.cta_primary_text || 'SHOP MATTRESSES',
      cta_primary_link: input.cta_primary_link || '/mattresses',
      cta_secondary_text: input.cta_secondary_text || null,
      cta_secondary_link: input.cta_secondary_link || null,
      image_url: input.image_url,
      position: input.position || 'hero',
      display_order: input.display_order ?? store.banners.length + 1,
      is_active: input.is_active ?? true,
      created_at: now,
    };
    store.banners.push(created);
    saveLocalStore(store);
    return created;
  },

  async deleteBanner(id: string) {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      await admin.from('banners').delete().eq('id', id);
      return;
    }
    const store = ensureLocalStore();
    store.banners = store.banners.filter((b) => b.id !== id);
    saveLocalStore(store);
  },

  // ---------------- CATEGORIES ----------------
  async getCategories(onlyActive = false): Promise<Category[]> {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      let q = admin.from('categories').select('*').order('display_order', { ascending: true });
      if (onlyActive) q = q.eq('is_active', true);
      const { data } = await q;
      return (data || []) as Category[];
    }
    const cats = ensureLocalStore().categories;
    return (onlyActive ? cats.filter((c) => c.is_active) : cats).sort(
      (a, b) => a.display_order - b.display_order
    );
  },

  async upsertCategory(input: Partial<Category> & { name: string; slug: string }): Promise<Category> {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      if (input.id) {
        const { data, error } = await admin
          .from('categories')
          .update(input)
          .eq('id', input.id)
          .select()
          .single();
        if (error) throw new Error(error.message);
        return data as Category;
      }
      const { data, error } = await admin.from('categories').insert(input).select().single();
      if (error) throw new Error(error.message);
      return data as Category;
    }
    const store = ensureLocalStore();
    if (input.id) {
      const idx = store.categories.findIndex((c) => c.id === input.id);
      if (idx >= 0) {
        store.categories[idx] = { ...store.categories[idx], ...input };
        saveLocalStore(store);
        return store.categories[idx];
      }
    }
    const created: Category = {
      id: crypto.randomUUID(),
      name: input.name,
      slug: input.slug,
      description: input.description || '',
      image_url: input.image_url || '/images/pocket-spring.jpg',
      display_order: input.display_order ?? store.categories.length + 1,
      is_active: input.is_active ?? true,
      seo_title: input.seo_title,
      seo_description: input.seo_description,
      created_at: new Date().toISOString(),
    };
    store.categories.push(created);
    saveLocalStore(store);
    return created;
  },

  async deleteCategory(id: string) {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      const { error } = await admin.from('categories').delete().eq('id', id);
      if (error) throw new Error(error.message);
      return;
    }
    const store = ensureLocalStore();
    const hasProducts = store.products.some((p) => p.category_id === id);
    if (hasProducts) {
      throw new Error('Cannot delete category while products belong to it. Reassign products first.');
    }
    store.categories = store.categories.filter((c) => c.id !== id);
    saveLocalStore(store);
  },

  // ---------------- PRODUCTS, IMAGES, VARIANTS ----------------
  async getProducts(options?: {
    onlyActive?: boolean;
    categorySlug?: string;
    bestSellersOnly?: boolean;
    sizeFilter?: string;
    search?: string;
  }): Promise<ProductWithDetails[]> {
    let categories: Category[];
    let products: Product[];
    let images: ProductImage[];
    let variants: ProductVariant[];

    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      const [cRes, pRes, iRes, vRes] = await Promise.all([
        admin.from('categories').select('*').order('display_order'),
        admin.from('products').select('*').order('display_order'),
        admin.from('product_images').select('*').order('display_order'),
        admin.from('product_variants').select('*'),
      ]);
      categories = (cRes.data || []) as Category[];
      products = (pRes.data || []) as Product[];
      images = (iRes.data || []) as ProductImage[];
      variants = (vRes.data || []) as ProductVariant[];
    } else {
      const store = ensureLocalStore();
      categories = store.categories;
      products = store.products;
      images = store.product_images;
      variants = store.product_variants;
    }

    let enriched = enrichProducts(products, categories, images, variants).sort(
      (a, b) => a.display_order - b.display_order
    );

    if (options?.onlyActive) {
      const activeCategoryIds = new Set(
        categories.filter((c) => c.is_active).map((c) => c.id)
      );
      enriched = enriched
        .filter((p) => p.is_active && activeCategoryIds.has(p.category_id))
        .map((p) => ({
          ...p,
          variants: p.variants.filter((v) => v.is_active),
        }));
    }

    if (options?.categorySlug) {
      enriched = enriched.filter((p) => p.category?.slug === options.categorySlug);
    }
    if (options?.bestSellersOnly) {
      enriched = enriched.filter((p) => p.is_best_seller);
    }
    if (options?.sizeFilter) {
      const target = options.sizeFilter.toLowerCase();
      enriched = enriched.filter((p) =>
        p.variants.some((v) => v.size_label.toLowerCase().includes(target))
      );
    }
    if (options?.search) {
      const q = options.search.toLowerCase();
      enriched = enriched.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.short_description.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q) ||
          (p.category?.name.toLowerCase().includes(q) ?? false)
      );
    }

    return enriched;
  },

  async getProductBySlug(slug: string, includeInactive = false): Promise<ProductWithDetails | null> {
    const all = await this.getProducts({ onlyActive: !includeInactive });
    return all.find((p) => p.slug === slug) || null;
  },

  async getProductById(id: string): Promise<ProductWithDetails | null> {
    const all = await this.getProducts({ onlyActive: false });
    return all.find((p) => p.id === id) || null;
  },

  async upsertProduct(
    input: Partial<Product> & { name: string; slug: string; category_id: string }
  ): Promise<Product> {
    const now = new Date().toISOString();
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      if (input.id) {
        const { data, error } = await admin
          .from('products')
          .update({ ...input, updated_at: now })
          .eq('id', input.id)
          .select()
          .single();
        if (error) throw new Error(error.message);
        return data as Product;
      }
      const { data, error } = await admin
        .from('products')
        .insert({ ...input, created_at: now, updated_at: now })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as Product;
    }
    const store = ensureLocalStore();
    if (input.id) {
      const idx = store.products.findIndex((p) => p.id === input.id);
      if (idx >= 0) {
        store.products[idx] = { ...store.products[idx], ...input, updated_at: now };
        saveLocalStore(store);
        return store.products[idx];
      }
    }
    const created: Product = {
      id: crypto.randomUUID(),
      category_id: input.category_id,
      name: input.name,
      slug: input.slug,
      sku_prefix: input.sku_prefix || 'RW-NEW',
      short_description: input.short_description || '',
      description: input.description || '',
      material: input.material || '',
      thickness_options: input.thickness_options || '6 inch',
      warranty: input.warranty || '',
      firmness: input.firmness || 'Medium Firm',
      highlights: input.highlights || [],
      is_best_seller: input.is_best_seller ?? false,
      is_featured: input.is_featured ?? false,
      is_active: input.is_active ?? true,
      is_demo: input.is_demo ?? false,
      display_order: input.display_order ?? store.products.length + 1,
      seo_title: input.seo_title,
      seo_description: input.seo_description,
      created_at: now,
      updated_at: now,
    };
    store.products.push(created);
    saveLocalStore(store);
    return created;
  },

  async deleteProduct(id: string) {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      await admin.from('products').delete().eq('id', id);
      return;
    }
    const store = ensureLocalStore();
    store.products = store.products.filter((p) => p.id !== id);
    store.product_images = store.product_images.filter((i) => i.product_id !== id);
    store.product_variants = store.product_variants.filter((v) => v.product_id !== id);
    saveLocalStore(store);
  },

  async addProductImage(input: Omit<ProductImage, 'id'>): Promise<ProductImage> {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      if (input.is_primary) {
        await admin
          .from('product_images')
          .update({ is_primary: false })
          .eq('product_id', input.product_id);
      }
      const { data, error } = await admin.from('product_images').insert(input).select().single();
      if (error) throw new Error(error.message);
      return data as ProductImage;
    }
    const store = ensureLocalStore();
    if (input.is_primary) {
      store.product_images = store.product_images.map((img) =>
        img.product_id === input.product_id ? { ...img, is_primary: false } : img
      );
    }
    const created: ProductImage = { id: crypto.randomUUID(), ...input };
    store.product_images.push(created);
    saveLocalStore(store);
    return created;
  },

  async deleteProductImage(id: string) {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      await admin.from('product_images').delete().eq('id', id);
      return;
    }
    const store = ensureLocalStore();
    store.product_images = store.product_images.filter((img) => img.id !== id);
    saveLocalStore(store);
  },

  async setPrimaryProductImage(productId: string, imageId: string) {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      await admin.from('product_images').update({ is_primary: false }).eq('product_id', productId);
      await admin.from('product_images').update({ is_primary: true }).eq('id', imageId);
      return;
    }
    const store = ensureLocalStore();
    store.product_images = store.product_images.map((img) =>
      img.product_id === productId ? { ...img, is_primary: img.id === imageId } : img
    );
    saveLocalStore(store);
  },

  async upsertVariant(
    input: Partial<ProductVariant> & {
      product_id: string;
      size_label: string;
      sku: string;
      mrp: number;
      selling_price: number;
    }
  ): Promise<ProductVariant> {
    const discount =
      input.mrp > 0
        ? Math.round((((input.mrp - input.selling_price) / input.mrp) * 100) * 100) / 100
        : 0;

    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      const payload = {
        product_id: input.product_id,
        size_label: input.size_label,
        dimensions_inches: input.dimensions_inches || input.size_label,
        thickness: input.thickness || '6 inch',
        sku: input.sku,
        mrp: input.mrp,
        selling_price: input.selling_price,
        stock_quantity: input.stock_quantity ?? 0,
        is_custom_size: input.is_custom_size ?? false,
        is_active: input.is_active ?? true,
      };
      if (input.id) {
        const { data, error } = await admin
          .from('product_variants')
          .update(payload)
          .eq('id', input.id)
          .select()
          .single();
        if (error) throw new Error(error.message);
        return data as ProductVariant;
      }
      const { data, error } = await admin
        .from('product_variants')
        .insert(payload)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as ProductVariant;
    }

    const store = ensureLocalStore();
    if (input.id) {
      const idx = store.product_variants.findIndex((v) => v.id === input.id);
      if (idx >= 0) {
        store.product_variants[idx] = {
          ...store.product_variants[idx],
          ...input,
          discount_percent: discount,
        };
        saveLocalStore(store);
        return store.product_variants[idx];
      }
    }
    const created: ProductVariant = {
      id: crypto.randomUUID(),
      product_id: input.product_id,
      size_label: input.size_label,
      dimensions_inches: input.dimensions_inches || input.size_label,
      thickness: input.thickness || '6 inch',
      sku: input.sku,
      mrp: Number(input.mrp),
      selling_price: Number(input.selling_price),
      discount_percent: discount,
      stock_quantity: Number(input.stock_quantity ?? 0),
      is_custom_size: input.is_custom_size ?? false,
      is_active: input.is_active ?? true,
    };
    store.product_variants.push(created);
    saveLocalStore(store);
    return created;
  },

  async deleteVariant(id: string) {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      await admin.from('product_variants').delete().eq('id', id);
      return;
    }
    const store = ensureLocalStore();
    store.product_variants = store.product_variants.filter((v) => v.id !== id);
    saveLocalStore(store);
  },

  // ---------------- COUPONS & SHIPPING ----------------
  async getCoupons(): Promise<Coupon[]> {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      const { data } = await admin.from('coupons').select('*').order('created_at', { ascending: false });
      return (data || []) as Coupon[];
    }
    return ensureLocalStore().coupons;
  },

  async validateCoupon(code: string, subtotal: number): Promise<{ valid: boolean; discount: number; message: string; coupon?: Coupon }> {
    const coupons = await this.getCoupons();
    const c = coupons.find((x) => x.code.toUpperCase() === code.trim().toUpperCase());
    if (!c || !c.is_active) {
      return { valid: false, discount: 0, message: 'Invalid or inactive coupon code.' };
    }
    if (c.expires_at && new Date(c.expires_at) < new Date()) {
      return { valid: false, discount: 0, message: 'This coupon has expired.' };
    }
    if (c.usage_limit && c.used_count >= c.usage_limit) {
      return { valid: false, discount: 0, message: 'Coupon usage limit has been reached.' };
    }
    if (subtotal < c.min_order_amount) {
      return {
        valid: false,
        discount: 0,
        message: `Minimum order value of ₹${c.min_order_amount.toLocaleString('en-IN')} required for ${c.code}.`,
      };
    }
    let discount =
      c.discount_type === 'percentage'
        ? Math.round((subtotal * c.discount_value) / 100)
        : c.discount_value;
    if (c.max_discount_amount && discount > c.max_discount_amount) {
      discount = c.max_discount_amount;
    }
    discount = Math.min(discount, subtotal);
    return { valid: true, discount, message: `Coupon ${c.code} applied!`, coupon: c };
  },

  async upsertCoupon(input: Partial<Coupon> & { code: string; discount_type: 'percentage' | 'fixed'; discount_value: number }): Promise<Coupon> {
    const cleanCode = input.code.trim().toUpperCase();
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      if (input.id) {
        const { data, error } = await admin.from('coupons').update({ ...input, code: cleanCode }).eq('id', input.id).select().single();
        if (error) throw new Error(error.message);
        return data as Coupon;
      }
      const { data, error } = await admin.from('coupons').insert({ ...input, code: cleanCode }).select().single();
      if (error) throw new Error(error.message);
      return data as Coupon;
    }
    const store = ensureLocalStore();
    if (input.id) {
      const idx = store.coupons.findIndex((c) => c.id === input.id);
      if (idx >= 0) {
        store.coupons[idx] = { ...store.coupons[idx], ...input, code: cleanCode };
        saveLocalStore(store);
        return store.coupons[idx];
      }
    }
    const created: Coupon = {
      id: crypto.randomUUID(),
      code: cleanCode,
      description: input.description || '',
      discount_type: input.discount_type,
      discount_value: Number(input.discount_value),
      min_order_amount: Number(input.min_order_amount ?? 0),
      max_discount_amount: input.max_discount_amount ? Number(input.max_discount_amount) : null,
      usage_limit: input.usage_limit ? Number(input.usage_limit) : null,
      used_count: 0,
      expires_at: input.expires_at || null,
      is_active: input.is_active ?? true,
      created_at: new Date().toISOString(),
    };
    store.coupons.push(created);
    saveLocalStore(store);
    return created;
  },

  async deleteCoupon(id: string) {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      await admin.from('coupons').delete().eq('id', id);
      return;
    }
    const store = ensureLocalStore();
    store.coupons = store.coupons.filter((c) => c.id !== id);
    saveLocalStore(store);
  },

  async getShippingConfig(): Promise<{ rules: ShippingRule[]; pincodes: ServiceablePincode[] }> {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      const [rRes, pRes] = await Promise.all([
        admin.from('shipping_rules').select('*'),
        admin.from('serviceable_pincodes').select('*').order('pincode'),
      ]);
      return {
        rules: (rRes.data || []) as ShippingRule[],
        pincodes: (pRes.data || []) as ServiceablePincode[],
      };
    }
    const store = ensureLocalStore();
    return { rules: store.shipping_rules, pincodes: store.serviceable_pincodes };
  },

  async calculateShipping(pincode: string, subtotalAfterDiscount: number) {
    const { rules, pincodes } = await this.getShippingConfig();
    const activeRule = rules.find((r) => r.is_active) || rules[0];
    const pinRecord = pincodes.find((p) => p.pincode === pincode.trim());

    if (!pinRecord) {
      return {
        serviceable: false,
        shippingCharge: activeRule ? Number(activeRule.base_shipping_charge) : 0,
        codAvailable: false,
        estimatedDays: '',
        city: '',
        state: '',
        message: 'PIN code not currently in automated delivery zones. Contact us on 9723928016 / WhatsApp for custom freight quote.',
      };
    }
    if (!pinRecord.is_serviceable) {
      return {
        serviceable: false,
        shippingCharge: 0,
        codAvailable: false,
        estimatedDays: '',
        city: pinRecord.city,
        state: pinRecord.state,
        message: `Delivery to ${pinRecord.pincode} (${pinRecord.city}) is currently paused.`,
      };
    }

    const freeThreshold = activeRule ? Number(activeRule.free_shipping_threshold) : 0;
    const baseCharge =
      pinRecord.shipping_charge_override !== null &&
      pinRecord.shipping_charge_override !== undefined
        ? Number(pinRecord.shipping_charge_override)
        : activeRule
        ? Number(activeRule.base_shipping_charge)
        : 0;

    const qualifiesFree = freeThreshold > 0 && subtotalAfterDiscount >= freeThreshold;
    const shippingCharge = qualifiesFree ? 0 : baseCharge;

    return {
      serviceable: true,
      shippingCharge,
      codAvailable: pinRecord.cod_available,
      estimatedDays: pinRecord.estimated_days || activeRule?.estimated_delivery_text || '',
      city: pinRecord.city,
      state: pinRecord.state,
      message: qualifiesFree
        ? `Free delivery available to ${pinRecord.city}, ${pinRecord.state}`
        : `Deliverable to ${pinRecord.city}, ${pinRecord.state}`,
    };
  },

  async upsertShippingRule(input: Partial<ShippingRule> & { name: string }): Promise<ShippingRule> {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      if (input.id) {
        const { data, error } = await admin.from('shipping_rules').update(input).eq('id', input.id).select().single();
        if (error) throw new Error(error.message);
        return data as ShippingRule;
      }
      const { data, error } = await admin.from('shipping_rules').insert(input).select().single();
      if (error) throw new Error(error.message);
      return data as ShippingRule;
    }
    const store = ensureLocalStore();
    if (input.id) {
      const idx = store.shipping_rules.findIndex((r) => r.id === input.id);
      if (idx >= 0) {
        store.shipping_rules[idx] = { ...store.shipping_rules[idx], ...input };
        saveLocalStore(store);
        return store.shipping_rules[idx];
      }
    }
    const created: ShippingRule = {
      id: crypto.randomUUID(),
      name: input.name,
      base_shipping_charge: Number(input.base_shipping_charge ?? 0),
      free_shipping_threshold: Number(input.free_shipping_threshold ?? 0),
      estimated_delivery_text: input.estimated_delivery_text || '',
      is_active: input.is_active ?? true,
    };
    store.shipping_rules.push(created);
    saveLocalStore(store);
    return created;
  },

  async upsertPincode(input: Partial<ServiceablePincode> & { pincode: string; city: string; state: string }): Promise<ServiceablePincode> {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      if (input.id) {
        const { data, error } = await admin.from('serviceable_pincodes').update(input).eq('id', input.id).select().single();
        if (error) throw new Error(error.message);
        return data as ServiceablePincode;
      }
      const { data, error } = await admin.from('serviceable_pincodes').insert(input).select().single();
      if (error) throw new Error(error.message);
      return data as ServiceablePincode;
    }
    const store = ensureLocalStore();
    if (input.id) {
      const idx = store.serviceable_pincodes.findIndex((p) => p.id === input.id);
      if (idx >= 0) {
        store.serviceable_pincodes[idx] = { ...store.serviceable_pincodes[idx], ...input };
        saveLocalStore(store);
        return store.serviceable_pincodes[idx];
      }
    }
    const created: ServiceablePincode = {
      id: crypto.randomUUID(),
      pincode: input.pincode.trim(),
      city: input.city,
      state: input.state,
      shipping_charge_override:
        input.shipping_charge_override !== undefined && input.shipping_charge_override !== null
          ? Number(input.shipping_charge_override)
          : null,
      estimated_days: input.estimated_days || '',
      cod_available: input.cod_available ?? true,
      is_serviceable: input.is_serviceable ?? true,
    };
    store.serviceable_pincodes.push(created);
    saveLocalStore(store);
    return created;
  },

  async deletePincode(id: string) {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      await admin.from('serviceable_pincodes').delete().eq('id', id);
      return;
    }
    const store = ensureLocalStore();
    store.serviceable_pincodes = store.serviceable_pincodes.filter((p) => p.id !== id);
    saveLocalStore(store);
  },

  // ---------------- ORDERS & PAYMENTS ----------------
  async getOrders(filter?: { userId?: string; orderNumber?: string; phone?: string }): Promise<Order[]> {
    let orders: Order[];
    let items: OrderItem[];
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      let q = admin.from('orders').select('*').order('created_at', { ascending: false });
      if (filter?.userId) q = q.eq('user_id', filter.userId);
      if (filter?.orderNumber) q = q.eq('order_number', filter.orderNumber);
      const { data: oData } = await q;
      orders = (oData || []) as Order[];
      const ids = orders.map((o) => o.id);
      if (ids.length > 0) {
        const { data: iData } = await admin.from('order_items').select('*').in('order_id', ids);
        items = (iData || []) as OrderItem[];
      } else {
        items = [];
      }
    } else {
      const store = ensureLocalStore();
      orders = [...store.orders].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      if (filter?.userId) orders = orders.filter((o) => o.user_id === filter.userId);
      if (filter?.orderNumber) orders = orders.filter((o) => o.order_number === filter.orderNumber);
      items = store.order_items;
    }
    if (filter?.phone) {
      const clean = filter.phone.replace(/\D/g, '').slice(-10);
      orders = orders.filter((o) => o.customer_phone.replace(/\D/g, '').slice(-10) === clean);
    }
    return orders.map((o) => ({
      ...o,
      items: items.filter((i) => i.order_id === o.id),
    }));
  },

  async getOrderById(id: string): Promise<Order | null> {
    const all = await this.getOrders();
    return all.find((o) => o.id === id) || null;
  },

  async createOrder(
    orderInput: Omit<Order, 'id' | 'created_at' | 'updated_at' | 'items'>,
    itemsInput: Omit<OrderItem, 'id' | 'order_id'>[]
  ): Promise<Order> {
    const now = new Date().toISOString();
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      const { data: order, error } = await admin
        .from('orders')
        .insert({ ...orderInput, created_at: now, updated_at: now })
        .select()
        .single();
      if (error) throw new Error(error.message);

      const itemsPayload = itemsInput.map((i) => ({ ...i, order_id: order.id }));
      const { data: savedItems, error: itemErr } = await admin
        .from('order_items')
        .insert(itemsPayload)
        .select();
      if (itemErr) throw new Error(itemErr.message);

      // Decrement variant stock & increment coupon used_count
      for (const item of itemsInput) {
        if (item.variant_id) {
          const { data: v } = await admin
            .from('product_variants')
            .select('stock_quantity')
            .eq('id', item.variant_id)
            .single();
          if (v) {
            await admin
              .from('product_variants')
              .update({ stock_quantity: Math.max(0, v.stock_quantity - item.quantity) })
              .eq('id', item.variant_id);
          }
        }
      }
      if (orderInput.coupon_code) {
        const { data: c } = await admin
          .from('coupons')
          .select('id, used_count')
          .eq('code', orderInput.coupon_code)
          .single();
        if (c) {
          await admin.from('coupons').update({ used_count: c.used_count + 1 }).eq('id', c.id);
        }
      }

      return { ...(order as Order), items: (savedItems || []) as OrderItem[] };
    }

    const store = ensureLocalStore();
    const orderId = crypto.randomUUID();
    const order: Order = {
      id: orderId,
      ...orderInput,
      created_at: now,
      updated_at: now,
    };
    const items: OrderItem[] = itemsInput.map((i) => ({
      id: crypto.randomUUID(),
      order_id: orderId,
      ...i,
    }));

    store.orders.unshift(order);
    store.order_items.push(...items);

    for (const item of itemsInput) {
      if (item.variant_id) {
        const vIdx = store.product_variants.findIndex((v) => v.id === item.variant_id);
        if (vIdx >= 0) {
          store.product_variants[vIdx].stock_quantity = Math.max(
            0,
            store.product_variants[vIdx].stock_quantity - item.quantity
          );
        }
      }
    }
    if (orderInput.coupon_code) {
      const cIdx = store.coupons.findIndex((c) => c.code === orderInput.coupon_code);
      if (cIdx >= 0) store.coupons[cIdx].used_count += 1;
    }

    saveLocalStore(store);
    return { ...order, items };
  },

  async updateOrder(
    id: string,
    patch: Partial<{
      order_status: OrderStatus;
      payment_status: PaymentStatus;
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
      tracking_number: string;
      courier_name: string;
      notes: string;
    }>
  ): Promise<Order> {
    const now = new Date().toISOString();
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      const { data, error } = await admin
        .from('orders')
        .update({ ...patch, updated_at: now })
        .eq('id', id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as Order;
    }
    const store = ensureLocalStore();
    const idx = store.orders.findIndex((o) => o.id === id);
    if (idx < 0) throw new Error('Order not found');
    store.orders[idx] = { ...store.orders[idx], ...patch, updated_at: now };
    saveLocalStore(store);
    return store.orders[idx];
  },

  async findOrderByRazorpayOrderId(rpOrderId: string): Promise<Order | null> {
    const orders = await this.getOrders();
    return orders.find((o) => o.razorpay_order_id === rpOrderId) || null;
  },

  async recordPaymentTransaction(tx: Omit<PaymentTransaction, 'id' | 'created_at'>): Promise<PaymentTransaction> {
    const now = new Date().toISOString();
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      const { data, error } = await admin
        .from('payment_transactions')
        .insert({ ...tx, created_at: now })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as PaymentTransaction;
    }
    const store = ensureLocalStore();
    const created: PaymentTransaction = {
      id: crypto.randomUUID(),
      ...tx,
      created_at: now,
    };
    store.payment_transactions.unshift(created);
    saveLocalStore(store);
    return created;
  },

  async getPaymentTransactions(): Promise<PaymentTransaction[]> {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      const { data } = await admin
        .from('payment_transactions')
        .select('*')
        .order('created_at', { ascending: false });
      return (data || []) as PaymentTransaction[];
    }
    return ensureLocalStore().payment_transactions;
  },

  // ---------------- PROFILES, CUSTOMERS, STAFF & AUTH ----------------
  async getProfiles(roleFilter?: string): Promise<Profile[]> {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      let q = admin.from('profiles').select('*').order('created_at', { ascending: false });
      if (roleFilter) q = q.eq('role', roleFilter);
      const { data } = await q;
      return (data || []) as Profile[];
    }
    const list = ensureLocalStore().profiles.map((p) => {
      const copy = { ...p };
      delete copy.password_hash;
      return copy;
    });
    return roleFilter ? list.filter((p) => p.role === roleFilter) : list;
  },

  async getProfileById(id: string): Promise<Profile | null> {
    const all = await this.getProfiles();
    return all.find((p) => p.id === id) || null;
  },

  async authenticateLocalUser(email: string, password: string): Promise<Profile | null> {
    const store = ensureLocalStore();
    const user = store.profiles.find(
      (p) => p.email.toLowerCase() === email.trim().toLowerCase() && p.is_active
    );
    if (!user || !user.password_hash) return null;
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return null;
    const copy = { ...user };
    delete copy.password_hash;
    return copy;
  },

  async registerCustomer(input: {
    full_name: string;
    email: string;
    phone: string;
    password: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
  }): Promise<Profile> {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      const { data: authData, error: authErr } = await admin.auth.admin.createUser({
        email: input.email,
        password: input.password,
        email_confirm: true,
        user_metadata: { full_name: input.full_name },
      });
      if (authErr || !authData.user) {
        throw new Error(authErr?.message || 'Registration failed');
      }
      const { data: prof, error: profErr } = await admin
        .from('profiles')
        .insert({
          id: authData.user.id,
          full_name: input.full_name,
          email: input.email.toLowerCase(),
          phone: input.phone,
          role: 'customer',
          address: input.address,
          city: input.city,
          state: input.state,
          pincode: input.pincode,
          is_active: true,
        })
        .select()
        .single();
      if (profErr) throw new Error(profErr.message);
      return prof as Profile;
    }

    const store = ensureLocalStore();
    const exists = store.profiles.some(
      (p) => p.email.toLowerCase() === input.email.trim().toLowerCase()
    );
    if (exists) throw new Error('An account with this email already exists.');
    const created: Profile = {
      id: crypto.randomUUID(),
      full_name: input.full_name,
      email: input.email.trim().toLowerCase(),
      phone: input.phone,
      role: 'customer',
      address: input.address,
      city: input.city,
      state: input.state,
      pincode: input.pincode,
      is_active: true,
      created_at: new Date().toISOString(),
      password_hash: await bcrypt.hash(input.password, 10),
    };
    store.profiles.push(created);
    saveLocalStore(store);
    const copy = { ...created };
    delete copy.password_hash;
    return copy;
  },

  async upsertStaff(input: {
    id?: string;
    full_name: string;
    email: string;
    phone?: string;
    role: Profile['role'];
    is_active: boolean;
    password?: string;
  }): Promise<Profile> {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      if (input.id) {
        const { data, error } = await admin
          .from('profiles')
          .update({
            full_name: input.full_name,
            phone: input.phone,
            role: input.role,
            is_active: input.is_active,
          })
          .eq('id', input.id)
          .select()
          .single();
        if (error) throw new Error(error.message);
        return data as Profile;
      }
      if (!input.password) throw new Error('Password required for new staff account');
      const { data: authData, error: authErr } = await admin.auth.admin.createUser({
        email: input.email,
        password: input.password,
        email_confirm: true,
      });
      if (authErr || !authData.user) throw new Error(authErr?.message || 'Failed creating user');
      const { data, error } = await admin
        .from('profiles')
        .insert({
          id: authData.user.id,
          full_name: input.full_name,
          email: input.email.toLowerCase(),
          phone: input.phone,
          role: input.role,
          is_active: input.is_active,
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as Profile;
    }

    const store = ensureLocalStore();
    if (input.id) {
      const idx = store.profiles.findIndex((p) => p.id === input.id);
      if (idx >= 0) {
        store.profiles[idx] = {
          ...store.profiles[idx],
          full_name: input.full_name,
          phone: input.phone,
          role: input.role,
          is_active: input.is_active,
          ...(input.password ? { password_hash: await bcrypt.hash(input.password, 10) } : {}),
        };
        saveLocalStore(store);
        const copy = { ...store.profiles[idx] };
        delete copy.password_hash;
        return copy;
      }
    }
    if (!input.password) throw new Error('Password required for new staff account');
    const created: Profile = {
      id: crypto.randomUUID(),
      full_name: input.full_name,
      email: input.email.trim().toLowerCase(),
      phone: input.phone,
      role: input.role,
      is_active: input.is_active,
      created_at: new Date().toISOString(),
      password_hash: await bcrypt.hash(input.password, 10),
    };
    store.profiles.push(created);
    saveLocalStore(store);
    const copy = { ...created };
    delete copy.password_hash;
    return copy;
  },

  // ---------------- WISHLISTS ----------------
  async getWishlist(userId: string): Promise<ProductWithDetails[]> {
    let productIds: string[] = [];
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      const { data } = await admin.from('wishlists').select('product_id').eq('user_id', userId);
      productIds = (data || []).map((r) => r.product_id);
    } else {
      productIds = ensureLocalStore()
        .wishlists.filter((w) => w.user_id === userId)
        .map((w) => w.product_id);
    }
    if (productIds.length === 0) return [];
    const all = await this.getProducts({ onlyActive: true });
    return all.filter((p) => productIds.includes(p.id));
  },

  async toggleWishlist(userId: string, productId: string): Promise<{ wished: boolean }> {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      const { data } = await admin
        .from('wishlists')
        .select('id')
        .eq('user_id', userId)
        .eq('product_id', productId)
        .maybeSingle();
      if (data) {
        await admin.from('wishlists').delete().eq('id', data.id);
        return { wished: false };
      }
      await admin.from('wishlists').insert({ user_id: userId, product_id: productId });
      return { wished: true };
    }
    const store = ensureLocalStore();
    const idx = store.wishlists.findIndex(
      (w) => w.user_id === userId && w.product_id === productId
    );
    if (idx >= 0) {
      store.wishlists.splice(idx, 1);
      saveLocalStore(store);
      return { wished: false };
    }
    store.wishlists.push({
      id: crypto.randomUUID(),
      user_id: userId,
      product_id: productId,
      created_at: new Date().toISOString(),
    });
    saveLocalStore(store);
    return { wished: true };
  },

  // ---------------- CRM: LEADS & FOLLOW-UPS ----------------
  async getLeads(): Promise<Lead[]> {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      const { data } = await admin.from('leads').select('*').order('created_at', { ascending: false });
      return (data || []) as Lead[];
    }
    return [...ensureLocalStore().leads].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  },

  async upsertLead(input: Partial<Lead> & { name: string; phone: string }): Promise<Lead> {
    const now = new Date().toISOString();
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      if (input.id) {
        const { data, error } = await admin
          .from('leads')
          .update({ ...input, updated_at: now })
          .eq('id', input.id)
          .select()
          .single();
        if (error) throw new Error(error.message);
        return data as Lead;
      }
      const { data, error } = await admin
        .from('leads')
        .insert({ ...input, created_at: now, updated_at: now })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as Lead;
    }
    const store = ensureLocalStore();
    if (input.id) {
      const idx = store.leads.findIndex((l) => l.id === input.id);
      if (idx >= 0) {
        store.leads[idx] = { ...store.leads[idx], ...input, updated_at: now };
        saveLocalStore(store);
        return store.leads[idx];
      }
    }
    const created: Lead = {
      id: crypto.randomUUID(),
      name: input.name,
      phone: input.phone,
      email: input.email || null,
      city: input.city || null,
      pincode: input.pincode || null,
      lead_source: input.lead_source || 'website_enquiry',
      lead_status: input.lead_status || 'new',
      assigned_staff_id: input.assigned_staff_id || null,
      interested_product_id: input.interested_product_id || null,
      next_follow_up_date: input.next_follow_up_date || null,
      notes: input.notes || null,
      converted_order_id: input.converted_order_id || null,
      created_at: now,
      updated_at: now,
    };
    store.leads.unshift(created);
    saveLocalStore(store);
    return created;
  },

  async deleteLead(id: string) {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      await admin.from('leads').delete().eq('id', id);
      return;
    }
    const store = ensureLocalStore();
    store.leads = store.leads.filter((l) => l.id !== id);
    store.follow_ups = store.follow_ups.filter((f) => f.lead_id !== id);
    saveLocalStore(store);
  },

  async getFollowUps(): Promise<FollowUp[]> {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      const { data } = await admin.from('follow_ups').select('*').order('scheduled_at', { ascending: true });
      return (data || []) as FollowUp[];
    }
    return [...ensureLocalStore().follow_ups].sort(
      (a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime()
    );
  },

  async upsertFollowUp(input: Partial<FollowUp> & { lead_id: string; scheduled_at: string; notes: string }): Promise<FollowUp> {
    const now = new Date().toISOString();
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      if (input.id) {
        const { data, error } = await admin.from('follow_ups').update(input).eq('id', input.id).select().single();
        if (error) throw new Error(error.message);
        return data as FollowUp;
      }
      const { data, error } = await admin.from('follow_ups').insert({ ...input, created_at: now }).select().single();
      if (error) throw new Error(error.message);
      return data as FollowUp;
    }
    const store = ensureLocalStore();
    if (input.id) {
      const idx = store.follow_ups.findIndex((f) => f.id === input.id);
      if (idx >= 0) {
        store.follow_ups[idx] = { ...store.follow_ups[idx], ...input };
        saveLocalStore(store);
        return store.follow_ups[idx];
      }
    }
    const created: FollowUp = {
      id: crypto.randomUUID(),
      lead_id: input.lead_id,
      staff_id: input.staff_id || null,
      scheduled_at: input.scheduled_at,
      status: input.status || 'pending',
      notes: input.notes,
      outcome: input.outcome || null,
      completed_at: input.completed_at || null,
      created_at: now,
    };
    store.follow_ups.push(created);
    saveLocalStore(store);
    return created;
  },

  // ---------------- REVIEWS ----------------
  async getReviews(onlyApproved = false, productId?: string): Promise<Review[]> {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      let q = admin.from('reviews').select('*').order('created_at', { ascending: false });
      if (onlyApproved) q = q.eq('is_approved', true);
      if (productId) q = q.eq('product_id', productId);
      const { data } = await q;
      return (data || []) as Review[];
    }
    let list = [...ensureLocalStore().reviews].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    if (onlyApproved) list = list.filter((r) => r.is_approved);
    if (productId) list = list.filter((r) => r.product_id === productId);
    return list;
  },

  async createReview(input: Omit<Review, 'id' | 'created_at'>): Promise<Review> {
    const now = new Date().toISOString();
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      const { data, error } = await admin.from('reviews').insert({ ...input, created_at: now }).select().single();
      if (error) throw new Error(error.message);
      return data as Review;
    }
    const store = ensureLocalStore();
    const created: Review = { id: crypto.randomUUID(), ...input, created_at: now };
    store.reviews.unshift(created);
    saveLocalStore(store);
    return created;
  },

  async updateReview(id: string, patch: Partial<Review>) {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      await admin.from('reviews').update(patch).eq('id', id);
      return;
    }
    const store = ensureLocalStore();
    const idx = store.reviews.findIndex((r) => r.id === id);
    if (idx >= 0) {
      store.reviews[idx] = { ...store.reviews[idx], ...patch };
      saveLocalStore(store);
    }
  },

  async deleteReview(id: string) {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      await admin.from('reviews').delete().eq('id', id);
      return;
    }
    const store = ensureLocalStore();
    store.reviews = store.reviews.filter((r) => r.id !== id);
    saveLocalStore(store);
  },

  // ---------------- BLOGS ----------------
  async getBlogs(onlyPublished = false): Promise<BlogPost[]> {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      let q = admin.from('blog_posts').select('*').order('created_at', { ascending: false });
      if (onlyPublished) q = q.eq('is_published', true);
      const { data } = await q;
      return (data || []) as BlogPost[];
    }
    const list = [...ensureLocalStore().blog_posts].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    return onlyPublished ? list.filter((b) => b.is_published) : list;
  },

  async getBlogBySlug(slug: string): Promise<BlogPost | null> {
    const blogs = await this.getBlogs(false);
    return blogs.find((b) => b.slug === slug) || null;
  },

  async upsertBlog(input: Partial<BlogPost> & { title: string; slug: string }): Promise<BlogPost> {
    const now = new Date().toISOString();
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      if (input.id) {
        const { data, error } = await admin.from('blog_posts').update({ ...input, updated_at: now }).eq('id', input.id).select().single();
        if (error) throw new Error(error.message);
        return data as BlogPost;
      }
      const { data, error } = await admin.from('blog_posts').insert({ ...input, created_at: now, updated_at: now }).select().single();
      if (error) throw new Error(error.message);
      return data as BlogPost;
    }
    const store = ensureLocalStore();
    if (input.id) {
      const idx = store.blog_posts.findIndex((b) => b.id === input.id);
      if (idx >= 0) {
        store.blog_posts[idx] = { ...store.blog_posts[idx], ...input, updated_at: now };
        saveLocalStore(store);
        return store.blog_posts[idx];
      }
    }
    const created: BlogPost = {
      id: crypto.randomUUID(),
      title: input.title,
      slug: input.slug,
      excerpt: input.excerpt || '',
      content: input.content || '',
      cover_image: input.cover_image || '/images/mattress-layers.jpg',
      category_tag: input.category_tag || 'Sleep Science',
      author_name: input.author_name || 'Renwells Sleep Desk',
      seo_title: input.seo_title,
      seo_description: input.seo_description,
      is_published: input.is_published ?? true,
      published_at: input.is_published ? now : null,
      created_at: now,
      updated_at: now,
    };
    store.blog_posts.unshift(created);
    saveLocalStore(store);
    return created;
  },

  async deleteBlog(id: string) {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      await admin.from('blog_posts').delete().eq('id', id);
      return;
    }
    const store = ensureLocalStore();
    store.blog_posts = store.blog_posts.filter((b) => b.id !== id);
    saveLocalStore(store);
  },

  // ---------------- CRM & ANALYTICS METRICS (REAL DB AGGREGATES) ----------------
  async getDashboardAnalytics() {
    const [orders, leads, followUps, profiles, products, categories] = await Promise.all([
      this.getOrders(),
      this.getLeads(),
      this.getFollowUps(),
      this.getProfiles(),
      this.getProducts({ onlyActive: false }),
      this.getCategories(false),
    ]);

    const customersMap = new Map<
      string,
      { name: string; phone: string; email: string; totalOrders: number; totalValue: number; lastOrderAt: string }
    >();
    for (const order of orders) {
      const key = order.customer_phone || order.customer_email;
      const existing = customersMap.get(key);
      const validSpend = order.order_status !== 'cancelled' && order.order_status !== 'refunded' ? Number(order.total_amount) : 0;
      if (existing) {
        existing.totalOrders += 1;
        existing.totalValue += validSpend;
        if (order.created_at > existing.lastOrderAt) existing.lastOrderAt = order.created_at;
      } else {
        customersMap.set(key, {
          name: order.customer_name,
          phone: order.customer_phone,
          email: order.customer_email,
          totalOrders: 1,
          totalValue: validSpend,
          lastOrderAt: order.created_at,
        });
      }
    }

    const totalRevenue = orders
      .filter((o) => o.order_status !== 'cancelled' && o.order_status !== 'refunded')
      .reduce((acc, o) => acc + Number(o.total_amount), 0);

    const paidRevenue = orders
      .filter((o) => o.payment_status === 'paid')
      .reduce((acc, o) => acc + Number(o.total_amount), 0);

    const lowStockVariants = products.flatMap((p) =>
      p.variants
        .filter((v) => v.stock_quantity <= 5 && v.is_active)
        .map((v) => ({ productName: p.name, sku: v.sku, size: v.size_label, stock: v.stock_quantity }))
    );

    const registeredCustomers = profiles.filter((p) => p.role === 'customer').length;

    return {
      storageMode: getStorageMode(),
      metrics: {
        totalLeads: leads.length,
        newEnquiries: leads.filter((l) => l.lead_status === 'new').length,
        convertedLeads: leads.filter((l) => l.lead_status === 'converted').length,
        pendingFollowUps: followUps.filter((f) => f.status === 'pending').length,
        totalCustomers: Math.max(customersMap.size, registeredCustomers),
        totalOrders: orders.length,
        totalRevenue,
        paidRevenue,
        activeProducts: products.filter((p) => p.is_active).length,
        activeCategories: categories.filter((c) => c.is_active).length,
      },
      lowStockVariants,
      customersSummary: Array.from(customersMap.values()),
    };
  },
};
