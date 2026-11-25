export type UserRole =
  | 'customer'
  | 'super_admin'
  | 'manager'
  | 'sales_staff'
  | 'order_staff';

export type OrderStatus =
  | 'new_order'
  | 'confirmed'
  | 'processing'
  | 'dispatched'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export type PaymentStatus =
  | 'pending'
  | 'awaiting_verification'
  | 'paid'
  | 'failed'
  | 'refunded';

export type PaymentMethod = 'razorpay' | 'cod' | 'manual_transfer';

export type LeadSource =
  | 'website_enquiry'
  | 'whatsapp_enquiry'
  | 'phone_enquiry'
  | 'contact_form'
  | 'custom_size_request';

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'proposal_sent'
  | 'converted'
  | 'lost';

export type FollowUpStatus = 'pending' | 'completed' | 'missed';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  role: UserRole;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  password_hash?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  display_order: number;
  is_active: boolean;
  seo_title?: string;
  seo_description?: string;
  created_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  alt_text: string;
  display_order: number;
  is_primary: boolean;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  size_label: string;
  dimensions_inches: string;
  thickness: string;
  sku: string;
  mrp: number;
  selling_price: number;
  discount_percent: number;
  stock_quantity: number;
  is_custom_size: boolean;
  is_active: boolean;
}

export interface Product {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  sku_prefix: string;
  short_description: string;
  description: string;
  material: string;
  thickness_options: string;
  warranty: string;
  firmness: string;
  highlights: string[];
  is_best_seller: boolean;
  is_featured: boolean;
  is_active: boolean;
  is_demo: boolean;
  display_order: number;
  seo_title?: string;
  seo_description?: string;
  created_at: string;
  updated_at: string;
}

export interface ProductWithDetails extends Product {
  category?: Category;
  images: ProductImage[];
  variants: ProductVariant[];
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_amount: number;
  max_discount_amount?: number | null;
  usage_limit?: number | null;
  used_count: number;
  expires_at?: string | null;
  is_active: boolean;
  created_at: string;
}

export interface ShippingRule {
  id: string;
  name: string;
  base_shipping_charge: number;
  free_shipping_threshold: number;
  estimated_delivery_text: string;
  is_active: boolean;
}

export interface ServiceablePincode {
  id: string;
  pincode: string;
  city: string;
  state: string;
  shipping_charge_override?: number | null;
  estimated_days: string;
  cod_available: boolean;
  is_serviceable: boolean;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  product_name: string;
  size_label: string;
  custom_dimensions?: string | null;
  thickness: string;
  sku: string;
  mrp: number;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface Order {
  id: string;
  order_number: string;
  user_id?: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  city: string;
  state: string;
  pincode: string;
  subtotal: number;
  discount_amount: number;
  coupon_code?: string | null;
  shipping_charge: number;
  total_amount: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  razorpay_signature?: string | null;
  manual_payment_ref?: string | null;
  tracking_number?: string | null;
  courier_name?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface PaymentTransaction {
  id: string;
  order_id: string;
  gateway: string;
  gateway_order_id?: string | null;
  gateway_payment_id?: string | null;
  amount: number;
  currency: string;
  status: string;
  method?: string | null;
  verified_by_server: boolean;
  raw_payload?: Record<string, unknown> | null;
  created_at: string;
}

export interface WishlistItem {
  id: string;
  user_id: string;
  product_id: string;
  created_at: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  city?: string | null;
  pincode?: string | null;
  lead_source: LeadSource;
  lead_status: LeadStatus;
  assigned_staff_id?: string | null;
  interested_product_id?: string | null;
  next_follow_up_date?: string | null;
  notes?: string | null;
  converted_order_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface FollowUp {
  id: string;
  lead_id: string;
  staff_id?: string | null;
  scheduled_at: string;
  status: FollowUpStatus;
  notes: string;
  outcome?: string | null;
  completed_at?: string | null;
  created_at: string;
}

export interface Review {
  id: string;
  product_id: string;
  customer_name: string;
  city?: string | null;
  rating: number;
  title: string;
  comment: string;
  is_verified_purchase: boolean;
  is_approved: boolean;
  is_demo: boolean;
  created_at: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image?: string | null;
  category_tag: string;
  author_name: string;
  seo_title?: string | null;
  seo_description?: string | null;
  is_published: boolean;
  published_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  cta_primary_text?: string | null;
  cta_primary_link?: string | null;
  cta_secondary_text?: string | null;
  cta_secondary_link?: string | null;
  image_url: string;
  position: 'hero' | 'promo_strip' | 'category_banner';
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface GeneralSettings {
  brandName: string;
  companyName: string;
  logoUrl: string;
  announcementText: string;
  phonePrimary: string;
  phoneSecondary: string;
  whatsappNumber: string;
  email: string;
  address: string;
  certification: string;
  instagramUrl: string;
  facebookUrl: string;
  googleBusinessUrl: string;
  showDemoBanner: boolean;
}

export interface SeoSettings {
  siteTitle: string;
  titleTemplate: string;
  defaultDescription: string;
  canonicalBaseUrl: string;
  gaMeasurementId: string;
  gscVerification: string;
}

export interface WebsiteSettings {
  general: GeneralSettings;
  seo: SeoSettings;
}

export interface DatabaseSnapshot {
  profiles: Profile[];
  categories: Category[];
  products: Product[];
  product_images: ProductImage[];
  product_variants: ProductVariant[];
  coupons: Coupon[];
  shipping_rules: ShippingRule[];
  serviceable_pincodes: ServiceablePincode[];
  orders: Order[];
  order_items: OrderItem[];
  payment_transactions: PaymentTransaction[];
  wishlists: WishlistItem[];
  leads: Lead[];
  follow_ups: FollowUp[];
  reviews: Review[];
  blog_posts: BlogPost[];
  banners: Banner[];
  website_settings: WebsiteSettings;
}
