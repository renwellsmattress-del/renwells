import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { withStaffGuard } from '@/lib/auth/api-guard';
import { hasModulePermission, ROLE_PERMISSIONS } from '@/lib/auth/rbac';
import { isRazorpayConfigured } from '@/lib/supabase/config';

export async function GET() {
  return withStaffGuard('dashboard', async (session) => {
    const role = session.role;
    const allowedModules = ROLE_PERMISSIONS[role];

    const [
      analytics,
      categories,
      products,
      orders,
      leads,
      followUps,
      coupons,
      shipping,
      payments,
      reviews,
      blogs,
      banners,
      profiles,
      settings,
    ] = await Promise.all([
      db.getDashboardAnalytics(),
      db.getCategories(false),
      db.getProducts({ onlyActive: false }),
      hasModulePermission(role, 'orders') ? db.getOrders() : Promise.resolve([]),
      hasModulePermission(role, 'leads') ? db.getLeads() : Promise.resolve([]),
      hasModulePermission(role, 'followups') ? db.getFollowUps() : Promise.resolve([]),
      hasModulePermission(role, 'coupons') ? db.getCoupons() : Promise.resolve([]),
      hasModulePermission(role, 'shipping')
        ? db.getShippingConfig()
        : Promise.resolve({ rules: [], pincodes: [] }),
      hasModulePermission(role, 'payments') ? db.getPaymentTransactions() : Promise.resolve([]),
      hasModulePermission(role, 'reviews') ? db.getReviews(false) : Promise.resolve([]),
      hasModulePermission(role, 'blogs') ? db.getBlogs(false) : Promise.resolve([]),
      hasModulePermission(role, 'banners') ? db.getBanners(false) : Promise.resolve([]),
      db.getProfiles(),
      db.getSettings(),
    ]);

    const staffList = profiles.filter((p) => p.role !== 'customer');

    return NextResponse.json({
      session,
      allowedModules,
      razorpayConfigured: isRazorpayConfigured(),
      analytics,
      categories,
      products,
      orders,
      leads,
      followUps,
      coupons,
      shipping,
      payments,
      reviews,
      blogs,
      banners,
      staff: hasModulePermission(role, 'staff')
        ? staffList
        : staffList.map((s) => ({ id: s.id, full_name: s.full_name, role: s.role })),
      customers: hasModulePermission(role, 'customers') ? analytics.customersSummary : [],
      settings,
    });
  });
}
