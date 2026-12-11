'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export type CartItem = {
  productId: string;
  name: string;
  slug: string;
  price: number;
  image: string | null;
  quantity: number;
  size?: string;
  color?: string;
  stock: number;
};

type CartContextValue = {
  items: CartItem[];
  ready: boolean;
  itemCount: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = 'glamorous-apparel-cart-v1';
const itemKey = (item: Pick<CartItem, 'productId' | 'size' | 'color'>) => `${item.productId}:${item.size ?? ''}:${item.color ?? ''}`;

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setItems(JSON.parse(saved) as CartItem[]);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const addItem = useCallback((item: Omit<CartItem, 'quantity'> & { quantity?: number }) => {
    setItems((current) => {
      const key = itemKey(item);
      const existing = current.find((line) => itemKey(line) === key);
      if (existing) {
        return current.map((line) => itemKey(line) === key
          ? { ...line, quantity: Math.min(line.stock, line.quantity + (item.quantity ?? 1)) }
          : line);
      }
      return [...current, { ...item, quantity: Math.min(item.stock, item.quantity ?? 1) }];
    });
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setItems((current) => current.map((line) => itemKey(line) === key
      ? { ...line, quantity: Math.max(1, Math.min(line.stock, quantity)) }
      : line));
  }, []);

  const removeItem = useCallback((key: string) => setItems((current) => current.filter((line) => itemKey(line) !== key)), []);
  const clearCart = useCallback(() => setItems([]), []);
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);

  const value = useMemo(() => ({ items, ready, itemCount, subtotal, addItem, updateQuantity, removeItem, clearCart }), [items, ready, itemCount, subtotal, addItem, updateQuantity, removeItem, clearCart]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error('useCart must be used inside CartProvider');
  return value;
}
