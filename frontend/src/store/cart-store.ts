"use client";

import { create } from "zustand";
import api from "@/lib/axios";

// ── Types ──────────────────────────────────────────────────────

export interface CartBook {
  id: number;
  title: string;
  author: string;
  price: number;
  stock: number;
  cover_image?: string;
  rating: number;
}

export interface CartItem {
  id: number;
  cart_id: number;
  book_id: number;
  quantity: number;
  book?: CartBook;
}

export interface Cart {
  id: number;
  user_id: number;
  items: CartItem[];
}

// ── State ──────────────────────────────────────────────────────

interface CartState {
  cart: Cart | null;
  isLoading: boolean;
  error: string | null;
  itemCount: number;

  loadCart: () => Promise<void>;
  addItem: (bookId: number, quantity?: number) => Promise<boolean>;
  updateQuantity: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  checkout: (couponCode?: string) => Promise<any>;
}

// ── Store ──────────────────────────────────────────────────────

export const useCartStore = create<CartState>((set, get) => ({
  cart: null,
  isLoading: false,
  error: null,
  itemCount: 0,

  loadCart: async () => {
    try {
      const { data } = await api.get("/cart");
      const count = data.items?.reduce((sum: number, item: CartItem) => sum + item.quantity, 0) || 0;
      set({ cart: data, itemCount: count, error: null });
    } catch {
      // User may not be logged in — that's fine
      set({ cart: null, itemCount: 0 });
    }
  },

  addItem: async (bookId: number, quantity = 1) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post("/cart/items", { book_id: bookId, quantity });
      const count = data.items?.reduce((sum: number, item: CartItem) => sum + item.quantity, 0) || 0;
      set({ cart: data, itemCount: count, isLoading: false });
      return true;
    } catch (err: any) {
      const msg = err?.response?.data?.detail || "Failed to add item to cart";
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  updateQuantity: async (itemId: number, quantity: number) => {
    try {
      const { data } = await api.put(`/cart/items/${itemId}`, { quantity });
      const count = data.items?.reduce((sum: number, item: CartItem) => sum + item.quantity, 0) || 0;
      set({ cart: data, itemCount: count });
    } catch (err: any) {
      set({ error: err?.response?.data?.detail || "Failed to update quantity" });
    }
  },

  removeItem: async (itemId: number) => {
    try {
      const { data } = await api.delete(`/cart/items/${itemId}`);
      const count = data.items?.reduce((sum: number, item: CartItem) => sum + item.quantity, 0) || 0;
      set({ cart: data, itemCount: count });
    } catch (err: any) {
      set({ error: err?.response?.data?.detail || "Failed to remove item" });
    }
  },

  clearCart: async () => {
    try {
      await api.delete("/cart");
      set({ cart: null, itemCount: 0 });
    } catch {
      // Ignore
    }
  },

  checkout: async (couponCode?: string) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post("/orders", {
        coupon_code: couponCode || null,
      });
      // Clear cart after successful order
      set({ cart: null, itemCount: 0, isLoading: false });
      return data;
    } catch (err: any) {
      const msg = err?.response?.data?.detail || "Checkout failed. Please try again.";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },
}));
