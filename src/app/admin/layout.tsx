'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Tag,
  ShoppingCart,
  Users,
  MessageSquare,
  Star,
  Ticket,
  Truck,
  FileText,
  Image,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Layers,
  Receipt,
} from 'lucide-react';

interface StaffSession {
  id: string;
  email: string;
  full_name: string;
  role: string;
  allowedModules: string[];
}

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, module: 'dashboard' },
  { href: '/admin/products', label: 'Products', icon: Package, module: 'products' },
  { href: '/admin/categories', label: 'Categories', icon: Tag, module: 'products' },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart, module: 'orders' },
  { href: '/admin/billing', label: 'GST Billing', icon: Receipt, module: 'billing' },
  { href: '/admin/leads', label: 'CRM Leads', icon: MessageSquare, module: 'crm' },
  { href: '/admin/customers', label: 'Customers', icon: Users, module: 'crm' },
  { href: '/admin/reviews', label: 'Reviews', icon: Star, module: 'reviews' },
  { href: '/admin/coupons', label: 'Coupons', icon: Ticket, module: 'coupons' },
  { href: '/admin/shipping', label: 'Shipping', icon: Truck, module: 'shipping' },
  { href: '/admin/blogs', label: 'Blogs', icon: FileText, module: 'blogs' },
  { href: '/admin/banners', label: 'Banners', icon: Image, module: 'banners' },
  { href: '/admin/staff', label: 'Staff', icon: Layers, module: 'staff' },
  { href: '/admin/settings', label: 'Settings', icon: Settings, module: 'settings' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSession] = useState<StaffSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (pathname === '/admin/login') {
      setLoading(false);
      return;
    }
    fetch('/api/admin/bootstrap')
      .then((r) => r.json())
      .then((d) => {
        if (!d.session) {
          router.replace('/admin/login');
        } else {
          // Merge allowedModules from bootstrap into session object
          setSession({ ...d.session, allowedModules: d.allowedModules ?? [] });
        }
      })
      .catch(() => router.replace('/admin/login'))
      .finally(() => setLoading(false));
  }, [pathname, router]);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  }

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#0097B2] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Loading admin panel…</p>
        </div>
      </div>
    );
  }

  if (!session) return null;

  const allowedModules: string[] = session.allowedModules ?? [];
  const allowedNav = NAV_ITEMS.filter(
    (n) => n.module === 'dashboard' || allowedModules.includes(n.module)
  );

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-3 border-b border-slate-200">
        <Link href="/admin" className="flex items-center gap-2">
          <img src="/logo.png" alt="Renwells Mattress" className="h-9 w-auto object-contain" />
          <div>
            <p className="text-[9px] text-slate-500 leading-tight uppercase tracking-wider font-semibold">Admin Panel</p>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
        {allowedNav.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-[#0097B2]/10 text-[#0097B2] border-l-2 border-[#0097B2] pl-[10px]'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
              {isActive && <ChevronRight className="w-3 h-3 ml-auto" />}
            </Link>
          );
        })}
      </nav>

      {/* User card */}
      <div className="p-4 border-t border-slate-200">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0097B2] to-[#007a90] flex items-center justify-center shrink-0">
            <span className="text-white text-xs font-bold">
              {session.full_name?.charAt(0)?.toUpperCase() || 'A'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-900 truncate">{session.full_name}</p>
            <p className="text-[10px] text-slate-500 truncate capitalize">{session.role.replace('_', ' ')}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 transition-colors font-medium"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-56 shrink-0 bg-white border-r border-slate-200 fixed inset-y-0 left-0 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative flex flex-col w-64 bg-white shadow-xl z-50">
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute top-3 right-3 p-1 rounded-lg hover:bg-slate-100"
            >
              <X className="w-5 h-5 text-slate-600" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 lg:pl-56 flex flex-col min-h-screen">
        {/* Mobile topbar */}
        <header className="lg:hidden sticky top-0 z-20 bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-slate-100"
          >
            <Menu className="w-5 h-5 text-slate-700" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-[#0097B2] flex items-center justify-center">
              <span className="text-white font-black text-xs">R</span>
            </div>
            <span className="font-black text-sm text-slate-900">RENWELLS Admin</span>
          </div>
          <div className="ml-auto text-xs text-slate-500 capitalize">{session.role.replace('_', ' ')}</div>
        </header>

        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
