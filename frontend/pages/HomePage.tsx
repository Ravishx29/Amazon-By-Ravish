import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Zap } from "lucide-react";
import { ProductCard } from "../components/ProductCard";
import { FakeStoreProductCard } from "../components/FakeStoreProductCard";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { useFakeStoreProducts } from "../hooks/useFakeStoreProducts";
import backend from "~backend/client";
import type { Product, Category } from "~backend/products/types";

// ── Trending strip (Fake Store API) shown on home page ───────────────────
function TrendingSection() {
  const { products, loading, error } = useFakeStoreProducts();
  if (error) return null;
  return (
    <div className="max-w-[1500px] mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Zap size={20} style={{ color: "#FF9900" }} />
          <h2 className="text-2xl font-bold text-gray-900">Trending Products</h2>
          <span className="text-xs bg-orange-100 text-orange-700 font-semibold px-2 py-0.5 rounded-full ml-1">
            Fake Store API
          </span>
        </div>
        <Link
          to="/products"
          style={{ color: "#FF9900" }}
          className="text-sm font-medium hover:underline flex items-center gap-1"
        >
          See all <ChevronRight size={16} />
        </Link>
      </div>
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {products.slice(0, 6).map((product) => (
            <FakeStoreProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, []);

  return (
    <div className="bg-gray-100 min-h-screen">
      <div
        className="relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #131921 0%, #232F3E 50%, #37475A 100%)",
          minHeight: "400px",
        }}
      >
        <div className="max-w-[1500px] mx-auto px-4 py-16 md:py-24 flex flex-col md:flex-row items-center gap-8">
          <div className="text-white flex-1">
            <div style={{ color: "#FF9900" }} className="text-sm font-semibold uppercase tracking-widest mb-3">
              Best Deals
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">
              Shop Everything<br />
              <span style={{ color: "#FF9900" }}>You Need</span>
            </h1>
            <p className="text-gray-300 text-lg mb-8 max-w-md">
              Discover millions of products with fast shipping and great prices.
            </p>
            <Link
              to="/products"
              style={{ backgroundColor: "#FF9900" }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded text-gray-900 font-bold hover:opacity-90 transition-opacity"
            >
              Shop Now <ChevronRight size={18} />
            </Link>
          </div>
          <div className="flex-1 hidden md:block">
            {/* Hero image or illustration could go here */}
          </div>
        </div>
      </div>



      {/* ── Trending strip from Fake Store API ────────────────────── */}
      <TrendingSection />

      <div style={{ backgroundColor: "#232F3E" }} className="mt-8 py-12">
        <div className="max-w-[1500px] mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Free Shipping</h2>
          <p className="text-gray-300">On orders over $25. Fast, reliable delivery to your door.</p>
        </div>
      </div>
    </div>
  );
}
