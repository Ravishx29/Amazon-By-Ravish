import { useState, useEffect } from "react";

export interface WishlistItem {
  id: string | number;
  type: "local" | "fake";
  title: string;
  price: number;
  image: string;
  rating?: any;
}

export function useWishlist() {
  const [wishlist, setWishlist] = useState<WishlistItem[]>(() => {
    try {
      const stored = localStorage.getItem("wishlist");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  const addToWishlist = (item: WishlistItem) => {
    setWishlist((prev) => {
      if (prev.some((p) => p.id === item.id && p.type === item.type)) return prev;
      return [...prev, item];
    });
  };

  const removeFromWishlist = (id: string | number, type: "local" | "fake") => {
    setWishlist((prev) => prev.filter((p) => !(p.id === id && p.type === type)));
  };

  const isInWishlist = (id: string | number, type: "local" | "fake") => {
    return wishlist.some((p) => p.id === id && p.type === type);
  };

  return { wishlist, addToWishlist, removeFromWishlist, isInWishlist };
}
