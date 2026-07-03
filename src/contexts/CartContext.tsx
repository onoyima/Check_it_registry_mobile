import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';
import { api } from '../api/client';
import type { MarketplaceListing, CartItem } from '../types';

interface CartContextType {
  items: CartItem[];
  loading: boolean;
  itemCount: number;
  subtotal: number;
  platformFee: number;
  total: number;
  addItem: (listing: MarketplaceListing) => Promise<void>;
  removeItem: (listingId: string) => void;
  clearCart: () => void;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};

const CART_STORAGE_KEY = 'cart_items';
const PLATFORM_FEE_RATE = 0.02;

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      const stored = await SecureStore.getItemAsync(CART_STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch {} finally {
      setLoading(false);
    }
  };

  const persistCart = async (newItems: CartItem[]) => {
    await SecureStore.setItemAsync(CART_STORAGE_KEY, JSON.stringify(newItems)).catch(() => {});
  };

  const addItem = async (listing: MarketplaceListing) => {
    const existing = items.find((i) => i.listing_id === listing.id);
    if (existing) {
      const updated = items.map((i) =>
        i.listing_id === listing.id ? { ...i, quantity: i.quantity + 1 } : i
      );
      setItems(updated);
      await persistCart(updated);
      return;
    }
    const newItem: CartItem = {
      id: `cart_${Date.now()}`,
      listing_id: listing.id,
      listing,
      quantity: 1,
      added_at: new Date().toISOString(),
    };
    const updated = [...items, newItem];
    setItems(updated);
    await persistCart(updated);
  };

  const removeItem = async (listingId: string) => {
    const updated = items.filter((i) => i.listing_id !== listingId);
    setItems(updated);
    await persistCart(updated);
  };

  const clearCart = async () => {
    setItems([]);
    await SecureStore.deleteItemAsync(CART_STORAGE_KEY).catch(() => {});
  };

  const refreshCart = useCallback(async () => {
    setLoading(true);
    try {
      const stored = await SecureStore.getItemAsync(CART_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as CartItem[];
        const valid: CartItem[] = [];
        for (const item of parsed) {
          try {
            const listing = await api.get<MarketplaceListing>(`/api/marketplace/${item.listing_id}`);
            if (listing && listing.status === 'active') {
              valid.push({ ...item, listing });
            }
          } catch {}
        }
        setItems(valid);
        await persistCart(valid);
      }
    } catch {} finally {
      setLoading(false);
    }
  }, []);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + (i.listing.price || 0) * i.quantity, 0);
  const platformFee = subtotal * PLATFORM_FEE_RATE;
  const total = subtotal + platformFee;

  return (
    <CartContext.Provider
      value={{ items, loading, itemCount, subtotal, platformFee, total, addItem, removeItem, clearCart, refreshCart }}
    >
      {children}
    </CartContext.Provider>
  );
};
