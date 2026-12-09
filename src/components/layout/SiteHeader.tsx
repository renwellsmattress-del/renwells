'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  ShoppingBag,
  User,
  Menu,
  X,
  Phone,
  Heart,
  ChevronDown,
  ShieldCheck,
  LayoutDashboard,
} from 'lucide-react';
import type { Category, GeneralSettings } from '@/types/database';
import { useStore } from '@/components/providers/StoreProvider';
import { isStaffRole } from '@/lib/auth/rbac';

export function SiteHeader({
  categories,
  settings,
}: {
  categories: Category[];
  settings: GeneralSettings;
}) {
  const { cartCount, setIsCartOpen, user, wishlistIds } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(`/mattresses?q=${encodeURIComponent(searchQuery.trim())}`);
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 shadow-[0_2px_16px_rgba(15,23,42,0.04)]">
      {/* Section 1: Announcement Bar */}
      <div className="bg-[#1E293B] text-white text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1.5">
          <div className="flex items-center gap-2 text-center sm:text-left">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0097B2] text-white font-semibold text-[10px] tracking-wide">
              <ShieldCheck className="w-3 h-3" />
              {settings.certification}
            </span>
            <span className="text-slate-200 line-clamp-1">
              {settings.announcementText}
            </span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-slate-300 shrink-0">
            <a
              href={`tel:+91${settings.phonePrimary}`}
              className="inline-flex items-center gap-1 hover:text-[#38BDF8] transition"
            >
              <Phone className="w-3 h-3 text-[#0097B2]" />
              +91 {settings.phonePrimary}
            </a>
            <span className="text-slate-600">|</span>
            <a
              href={`tel:+91${settings.phoneSecondary}`}
              className="hover:text-[#38BDF8] transition"
            >
              +91 {settings.phoneSecondary}
            </a>
            <span className="text-slate-600">|</span>
            <Link href="/track-order" className="hover:text-white font-medium">
              Track Order
            </Link>
          </div>
        </div>
      </div>

      {/* Section 2: Main Navigation Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3">
        {/* Mobile Menu Toggle + Logo */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>
          <Link href="/" className="flex items-center shrink-0">
            <img
              src={settings.logoUrl || '/logo.png'}
              alt={`${settings.brandName} Logo`}
              className="h-10 sm:h-14 w-auto object-contain"
            />
          </Link>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-700">
          <Link href="/mattresses" className="hover:text-[#0097B2] transition">
            All Mattresses
          </Link>

          <div className="relative group py-3">
            <button
              type="button"
              className="inline-flex items-center gap-1 hover:text-[#0097B2] transition cursor-pointer"
            >
              Categories <ChevronDown className="w-4 h-4" />
            </button>
            <div className="absolute left-0 top-full w-64 bg-white rounded-2xl border border-slate-200 shadow-xl p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#E6F7FA] hover:text-[#0097B2] transition"
                >
                  <img
                    src={cat.image_url || '/images/pocket-spring.jpg'}
                    alt={cat.name}
                    className="w-9 h-9 rounded-lg object-cover shrink-0"
                  />
                  <span className="text-sm font-semibold">{cat.name}</span>
                </Link>
              ))}
            </div>
          </div>

          <Link href="/mattress-by-size" className="hover:text-[#0097B2] transition">
            By Size
          </Link>
          <Link href="/manufacturing" className="hover:text-[#0097B2] transition">
            Manufacturing
          </Link>
          <Link href="/about" className="hover:text-[#0097B2] transition">
            About
          </Link>
          <Link href="/blog" className="hover:text-[#0097B2] transition">
            Sleep Guide
          </Link>
          <Link href="/contact" className="hover:text-[#0097B2] transition">
            Contact
          </Link>
        </nav>

        {/* Right Actions: Search, Admin, Wishlist, Account, Cart */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setSearchOpen((s) => !s)}
            className="p-2.5 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-[#0097B2] transition cursor-pointer"
            aria-label="Search mattresses"
          >
            <Search className="w-5 h-5" />
          </button>

          {user && isStaffRole(user.role) && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-[#0097B2] transition"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              CRM / Admin
            </Link>
          )}

          <Link
            href="/account?tab=wishlist"
            className="hidden sm:inline-flex relative p-2.5 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-[#C81E6E] transition"
            aria-label="Wishlist"
          >
            <Heart className="w-5 h-5" />
            {wishlistIds.length > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#C81E6E] text-white text-[10px] font-bold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            href="/account"
            className="p-2.5 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-[#0097B2] transition inline-flex items-center gap-1.5"
            aria-label="Account"
          >
            <User className="w-5 h-5" />
            <span className="hidden xl:inline text-xs font-semibold">
              {user?.full_name ? user.full_name.split(' ')[0] : 'Account'}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative inline-flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-[#0097B2] hover:bg-[#007A91] text-white font-semibold text-sm transition cursor-pointer shadow-sm"
            aria-label="Open shopping cart"
          >
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline">Cart</span>
            <span className="px-1.5 py-0.5 rounded-md bg-white text-[#0097B2] text-xs font-extrabold min-w-[20px] text-center">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Search Bar Dropdown */}
      {searchOpen && (
        <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
          <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search PU Foam, Latex, Memory Foam, Pocket Spring, Hotel Mattress..."
              autoFocus
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0097B2] text-white font-semibold text-sm hover:bg-[#007A91] transition cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer Navigation */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full overflow-y-auto shadow-2xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <img
                  src={settings.logoUrl || '/logo.png'}
                  alt={settings.brandName}
                  className="h-9 w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-4 space-y-1">
                <Link
                  href="/mattresses"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-3 rounded-xl font-semibold text-slate-800 hover:bg-[#E6F7FA]"
                >
                  All Mattresses
                </Link>
                <div className="px-3 pt-2 pb-1 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Shop by Category
                </div>
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="block px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-[#E6F7FA] hover:text-[#0097B2]"
                  >
                    {cat.name}
                  </Link>
                ))}
                <div className="border-t border-slate-100 my-2" />
                <Link
                  href="/mattress-by-size"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl font-medium text-slate-700 hover:bg-slate-100"
                >
                  Mattress by Size
                </Link>
                <Link
                  href="/manufacturing"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl font-medium text-slate-700 hover:bg-slate-100"
                >
                  Manufacturing
                </Link>
                <Link
                  href="/quality-certification"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl font-medium text-slate-700 hover:bg-slate-100"
                >
                  Quality & Certification
                </Link>
                <Link
                  href="/about"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl font-medium text-slate-700 hover:bg-slate-100"
                >
                  About Renwells
                </Link>
                <Link
                  href="/blog"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl font-medium text-slate-700 hover:bg-slate-100"
                >
                  Sleep Guide Blog
                </Link>
                <Link
                  href="/faqs"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl font-medium text-slate-700 hover:bg-slate-100"
                >
                  FAQs
                </Link>
                <Link
                  href="/track-order"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl font-medium text-slate-700 hover:bg-slate-100"
                >
                  Track Order
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl font-medium text-slate-700 hover:bg-slate-100"
                >
                  Contact Us
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl font-semibold text-[#0097B2] hover:bg-[#E6F7FA]"
                >
                  Admin & CRM Portal
                </Link>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 text-xs text-slate-600 space-y-1">
              <p className="font-semibold text-slate-800">{settings.companyName}</p>
              <p>Call: +91 {settings.phonePrimary} / +91 {settings.phoneSecondary}</p>
              <p>{settings.email}</p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
