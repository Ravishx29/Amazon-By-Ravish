import { useState, useEffect, useCallback } from "react";
import { useAuth } from "./useAuth";
import type { CartItem } from "~backend/cart/types";

export interface FakeCartItem {
  id: number;
  title: string;
  price: number;
  image: string;
  quantity: number;
}

export function useCart() {
  const { authedBackend } = useAuth();
  const [backendCartCount, setBackendCartCount] = useState(0);
  const [fakeCartItems, setFakeCartItems] = useState<FakeCartItem[]>(() => {
    try {
      const stored = localStorage.getItem("fakeCartItems");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem("fakeCartItems", JSON.stringify(fakeCartItems));
  }, [fakeCartItems]);

  const cartCount = backendCartCount + fakeCartItems.reduce((sum, item) => sum + item.quantity, 0);

  const fetchCartCount = useCallback(async () => {
    try {
      const res = await authedBackend.cart.getCart();
      setBackendCartCount(res.items.reduce((sum, item) => sum + item.quantity, 0));
    } catch {
      setBackendCartCount(0);
    }
  }, [authedBackend]);

  useEffect(() => {
    fetchCartCount();
  }, [fetchCartCount]);

  const addToCart = useCallback(
    async (productId: number, quantity: number = 1) => {
      setLoading(true);
      try {
        await authedBackend.cart.addToCart({ productId, quantity });
        await fetchCartCount();
        return true;
      } catch (err) {
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [authedBackend, fetchCartCount]
  );
  const addToFakeCart = useCallback((item: Omit<FakeCartItem, "quantity">) => {
    setFakeCartItems((prev) => {
      const existing = prev.find((p) => p.id === item.id);
      if (existing) {
        return prev.map((p) =>
          p.id === item.id ? { ...p, quantity: p.quantity + 1 } : p
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  }, []);

  const updateFakeCartQuantity = useCallback((id: number, quantity: number) => {
    setFakeCartItems((prev) =>
      quantity > 0
        ? prev.map((p) => (p.id === id ? { ...p, quantity } : p))
        : prev.filter((p) => p.id !== id)
    );
  }, []);

  const removeFromFakeCart = useCallback((id: number) => {
    setFakeCartItems((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const clearFakeCart = useCallback(() => {
    setFakeCartItems([]);
  }, []);

  return {
    cartCount,
    fetchCartCount,
    addToCart,
    loading,
    fakeCartItems,
    addToFakeCart,
    updateFakeCartQuantity,
    removeFromFakeCart,
    clearFakeCart,
  };
}
