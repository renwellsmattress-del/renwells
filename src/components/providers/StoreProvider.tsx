'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Profile } from '@/types/database';

export interface CartItem {
  key: string; // productId::variantId::customDimensions
  product_id: string;
  variant_id: string;
  slug: string;
  name: string;
  image_url: string;
  size_label: string;
  custom_dimensions?: string;
  thickness: string;
  sku: string;
  mrp: number;
  unit_price: number;
  quantity: number;
  stock_quantity: number;
}

interface StoreContextType {
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'key'>, openDrawer?: boolean) => void;
  updateQuantity: (key: string, qty: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  user: Partial<Profile> | null;
  refreshUser: () => Promise<void>;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<void>;
}

const StoreContext = createContext<StoreContextType | null>(null);
const CART_KEY = 'renwells_cart_v1';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [user, setUser] = useState<Partial<Profile> | null>(null);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      if (saved) {
        setCart(JSON.parse(saved));
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
    void refreshUser();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  async function refreshUser() {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      const data = await res.json();
      setUser(data.user || null);
      if (data.user) {
        const wRes = await fetch('/api/storefront/wishlist', { cache: 'no-store' });
        const wData = await wRes.json();
        setWishlistIds((wData.items || []).map((p: { id: string }) => p.id));
      } else {
        setWishlistIds([]);
      }
    } catch {
      setUser(null);
    }
  }

  function addToCart(item: Omit<CartItem, 'key'>, openDrawer = true) {
    const key = `${item.product_id}::${item.variant_id}::${item.custom_dimensions || ''}`;
    setCart((prev) => {
      const existing = prev.find((c) => c.key === key);
      if (existing) {
        return prev.map((c) =>
          c.key === key
            ? { ...c, quantity: Math.min(c.stock_quantity || 20, c.quantity + item.quantity) }
            : c
        );
      }
      return [...prev, { ...item, key }];
    });
    if (openDrawer) setIsCartOpen(true);
  }

  function updateQuantity(key: string, qty: number) {
    if (qty <= 0) {
      removeFromCart(key);
      return;
    }
    setCart((prev) =>
      prev.map((c) => (c.key === key ? { ...c, quantity: Math.min(20, qty) } : c))
    );
  }

  function removeFromCart(key: string) {
    setCart((prev) => prev.filter((c) => c.key !== key));
  }

  function clearCart() {
    setCart([]);
  }

  async function toggleWishlist(productId: string) {
    if (!user) {
      window.location.href = '/account?redirect=wishlist';
      return;
    }
    const res = await fetch('/api/storefront/wishlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId }),
    });
    if (res.ok) {
      const data = await res.json();
      setWishlistIds((prev) =>
        data.wished ? [...new Set([...prev, productId])] : prev.filter((id) => id !== productId)
      );
    }
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        cartSubtotal,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        user,
        refreshUser,
        wishlistIds,
        toggleWishlist,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
