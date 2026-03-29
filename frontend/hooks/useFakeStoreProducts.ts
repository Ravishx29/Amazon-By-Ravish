import { useState, useEffect } from "react";

export interface FakeStoreProduct {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
}

// Singleton cache so we don't re-fetch on every filter change
let cachedProducts: FakeStoreProduct[] | null = null;
let fetchPromise: Promise<FakeStoreProduct[]> | null = null;

async function fetchFakeStoreProducts(): Promise<FakeStoreProduct[]> {
  if (cachedProducts) return cachedProducts;
  if (fetchPromise) return fetchPromise;
  fetchPromise = fetch("https://fakestoreapi.com/products")
    .then((res) => {
      if (!res.ok) throw new Error("Failed to fetch Fake Store products");
      return res.json() as Promise<FakeStoreProduct[]>;
    })
    .then((data) => {
      cachedProducts = data;
      return data;
    });
  return fetchPromise;
}

export function useFakeStoreProducts(categoryFilter?: string, search?: string) {
  const [allProducts, setAllProducts] = useState<FakeStoreProduct[]>(cachedProducts ?? []);
  const [loading, setLoading] = useState(!cachedProducts);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cachedProducts) {
      setAllProducts(cachedProducts);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchFakeStoreProducts()
      .then((data) => {
        setAllProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // Derive unique categories from all products
  const categories = Array.from(new Set(allProducts.map((p) => p.category))).sort();

  // Filtered products based on current filters
  const filtered = allProducts.filter((p) => {
    const matchesCategory = !categoryFilter || p.category === categoryFilter;
    const matchesSearch =
      !search ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return { products: filtered, categories, loading, error };
}
