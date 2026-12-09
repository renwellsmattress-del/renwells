import type { UserRole } from '@/types/database';

export type AdminModule =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'images'
  | 'variants'
  | 'pricing'
  | 'inventory'
  | 'orders'
  | 'customers'
  | 'leads'
  | 'followups'
  | 'coupons'
  | 'payments'
  | 'shipping'
  | 'reviews'
  | 'blogs'
  | 'banners'
  | 'seo'
  | 'staff'
  | 'reports'
  | 'billing'
  | 'settings';

export const STAFF_ROLES: UserRole[] = [
  'super_admin',
  'manager',
  'sales_staff',
  'order_staff',
];

export const ROLE_LABELS: Record<UserRole, string> = {
  customer: 'Customer',
  super_admin: 'Super Admin',
  manager: 'Manager',
  sales_staff: 'Sales Staff',
  order_staff: 'Order Management Staff',
};

export const ROLE_PERMISSIONS: Record<UserRole, AdminModule[]> = {
  customer: [],
  super_admin: [
    'dashboard',
    'products',
    'categories',
    'images',
    'variants',
    'pricing',
    'inventory',
    'orders',
    'customers',
    'leads',
    'followups',
    'coupons',
    'payments',
    'shipping',
    'reviews',
    'blogs',
    'banners',
    'seo',
    'staff',
    'reports',
    'billing',
    'settings',
  ],
  manager: [
    'dashboard',
    'products',
    'categories',
    'images',
    'variants',
    'pricing',
    'inventory',
    'orders',
    'customers',
    'leads',
    'followups',
    'coupons',
    'payments',
    'shipping',
    'reviews',
    'blogs',
    'banners',
    'reports',
  ],
  sales_staff: ['dashboard', 'leads', 'followups', 'customers', 'orders'],
  order_staff: ['dashboard', 'orders', 'inventory', 'shipping', 'payments'],
};

export function isStaffRole(role?: UserRole | null): boolean {
  return Boolean(role && STAFF_ROLES.includes(role));
}

export function hasModulePermission(
  role: UserRole | undefined | null,
  module: AdminModule
): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(module) ?? false;
}
