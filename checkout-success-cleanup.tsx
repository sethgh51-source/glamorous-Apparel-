'use client';

import { useEffect } from 'react';
import { useCart } from '@/components/cart-context';

export function CheckoutSuccessCleanup() {
  const { clearCart } = useCart();
  useEffect(() => { clearCart(); }, [clearCart]);
  return null;
}
