import { useEffect, useState, useCallback } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Filter, ChevronDown, ChevronUp, Zap } from "lucide-react";
import { ProductCard } from "../components/ProductCard";
import { FakeStoreProductCard } from "../components/FakeStoreProductCard";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { useFakeStoreProducts } from "../hooks/useFakeStoreProducts";
import backend from "~backend/client";
import type { Product, Category } from "~backend/products/types";

// Fake Store category labels + slugs used in the filter UI
const FAKE_CATEGORIES = [
  { label: "All", value: "" },
  { label: "Electronics", value: "electronics" },
  { label: "Jewelery", value: "jewelery" },
  { label: "Men's Clothing", value: "men's clothing" },
  { label: "Women's Clothing", value: "women's clothing" },
];

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [backendError, setBackendError] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Fake Store category filter — driven by URL ?fakecat= param (set by Navbar links)
  const fakeCategory = decodeURIComponent(searchParams.get("fakecat") ?? "");

  const setFakeCategory = (val: string) => {
    const params = new URLSearchParams(searchParams);
    if (val) params.set("fakecat", encodeURIComponent(val));
    else params.delete("fakecat");
    setSearchParams(params);
  };

  const search = searchParams.get("search") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const page = parseInt(searchParams.get("page") ?? "1");
  const [minPrice, setMinPrice] = useState<number | undefined>();
  const [maxPrice, setMaxPrice] = useState<number | undefined>(1000);

  // ── Fake Store API products ──────────────────────────────────────────────
  const {
    products: fakeProducts,
    loading: fakeLoading,
    error: fakeError,
  } = useFakeStoreProducts(fakeCategory || undefined, search);
  // ────────────────────────────────────────────────────────────────────────

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setBackendError(false);
    try {
      const res = await backend.products.listProducts({
        search,
        category,
        page,
        limit: 12,
        minPrice,
        maxPrice,
      });
      setProducts(res.products);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch {
      // Backend (Encore) is not running — hide the section silently
      setBackendError(true);
    } finally {
      setLoading(false);
    }
  }, [search, category, page, minPrice, maxPrice]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    backend.products.listCategories().then((res) => setCategories(res.categories));
  }, []);

  const setCategory = (slug: string | undefined) => {
    const params = new URLSearchParams(searchParams);
    if (slug) params.set("category", slug);
    else params.delete("category");
    params.delete("page");
    setSearchParams(params);
  };

  const setPage = (p: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", String(p));
    setSearchParams(params);
  };

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="max-w-[1500px] mx-auto px-4 py-6">
        {search && (
          <p className="text-gray-700 mb-4 text-sm">
            Showing results for <strong>"{search}"</strong> — {total} local results
            {fakeProducts.length > 0 && ` + ${fakeProducts.length} trending results`}
          </p>
        )}

        <div className="flex gap-6">
          {/* ── Sidebar filters ──────────────────────────────────────── */}
          <aside className={`w-56 flex-shrink-0 ${showFilters ? "block" : "hidden"} md:block`}>
            <div className="bg-white border border-gray-200 rounded p-4 space-y-6 sticky top-24">
              {/* DB categories */}
              <div>
                <h3 className="font-bold text-sm mb-3 text-gray-900">Category</h3>
                <ul className="space-y-1">
                  <li>
                    <button
                      onClick={() => setCategory(undefined)}
                      className={`text-sm w-full text-left px-2 py-1 rounded hover:bg-gray-100 ${!category ? "font-bold text-orange-600" : "text-gray-700"}`}
                    >
                      All Categories
                    </button>
                  </li>
                  {categories.map((cat) => (
                    <li key={cat.id}>
                      <button
                        onClick={() => setCategory(cat.slug)}
                        className={`text-sm w-full text-left px-2 py-1 rounded hover:bg-gray-100 ${category === cat.slug ? "font-bold text-orange-600" : "text-gray-700"}`}
                      >
                        {cat.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Price range */}
              <div>
                <h3 className="font-bold text-sm mb-3 text-gray-900">Price Range</h3>
                <div className="space-y-2">
                  <input
                    type="range"
                    min={0}
                    max={1000}
                    value={maxPrice ?? 1000}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full accent-orange-500"
                  />
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>$0</span>
                    <span>${maxPrice ?? 1000}</span>
                  </div>
                </div>
              </div>

              {/* Fake Store categories */}
              <div>
                <h3 className="font-bold text-sm mb-1 text-gray-900 flex items-center gap-1">
                  <Zap size={13} style={{ color: "#FF9900" }} />
                  Trending Filter
                </h3>
                <p className="text-[10px] text-gray-400 mb-2 uppercase tracking-wide">
                  Fake Store API
                </p>
                <ul className="space-y-1">
                  {FAKE_CATEGORIES.map((fc) => (
                    <li key={fc.value}>
                      <button
                        onClick={() => setFakeCategory(fc.value)}
                        className={`text-sm w-full text-left px-2 py-1 rounded hover:bg-gray-100 ${
                          fakeCategory === fc.value
                            ? "font-bold text-orange-600"
                            : "text-gray-700"
                        }`}
                      >
                        {fc.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>

          {/* ── Main content ─────────────────────────────────────────── */}
          <div className="flex-1 min-w-0">
            {/* Mobile filter toggle */}
            <div className="flex items-center justify-between mb-4">
              <button
                className="md:hidden flex items-center gap-2 text-sm font-medium px-3 py-1.5 border border-gray-300 rounded bg-white"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter size={14} />
                Filters
                {showFilters ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              <p className="text-sm text-gray-600">
                {total} results {category && `in ${categories.find((c) => c.slug === category)?.name}`}
              </p>
            </div>

            {/* ── Section 1: Local DB products (hidden when backend offline) ── */}
            {!backendError && (
              <>
                <h2 className="text-lg font-bold text-gray-800 mb-3">Our Products</h2>
                {loading ? (
                  <LoadingSpinner />
                ) : products.length === 0 ? (
                  <div className="bg-white rounded border border-gray-200 p-12 text-center mb-8">
                    <p className="text-gray-500 text-lg">No products found</p>
                    <Link to="/products" className="text-orange-600 hover:underline text-sm mt-2 inline-block">
                      Clear filters
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-4">
                    {products.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center gap-1 mt-4 mb-10">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        onClick={() => setPage(p)}
                        className={`w-9 h-9 rounded text-sm font-medium transition-colors ${
                          p === page
                            ? "text-gray-900"
                            : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
                        }`}
                        style={p === page ? { backgroundColor: "#FF9900" } : {}}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* ── Section 2: Fake Store API products ──────────────── */}
            <div className="border-t border-gray-200 pt-8 mt-4">
              <div className="flex items-center gap-2 mb-1">
                <Zap size={18} style={{ color: "#FF9900" }} />
                <h2 className="text-lg font-bold text-gray-800">Trending Products</h2>
                <span className="ml-auto text-xs bg-orange-100 text-orange-700 font-semibold px-2 py-0.5 rounded-full">
                  via Fake Store API
                </span>
              </div>
              <p className="text-xs text-gray-400 mb-4">
                {fakeCategory
                  ? `Showing ${fakeProducts.length} products in "${FAKE_CATEGORIES.find((c) => c.value === fakeCategory)?.label}"`
                  : `Showing all ${fakeProducts.length} trending products`}
              </p>

              {fakeError ? (
                <div className="bg-red-50 border border-red-200 rounded p-6 text-center text-sm text-red-600">
                  Could not load trending products: {fakeError}
                </div>
              ) : fakeLoading ? (
                <LoadingSpinner />
              ) : fakeProducts.length === 0 ? (
                <div className="bg-white rounded border border-gray-200 p-8 text-center">
                  <p className="text-gray-500">No trending products found for this filter.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {fakeProducts.map((product) => (
                    <FakeStoreProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
