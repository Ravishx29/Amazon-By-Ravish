import { useState } from "react";
import type { MouseEvent } from "react";
import { ExternalLink, ShoppingCart, Star } from "lucide-react";
import type { FakeStoreProduct } from "../hooks/useFakeStoreProducts";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../hooks/useWishlist";
import { useToast } from "@/components/ui/use-toast";

interface FakeStoreProductCardProps {
  product: FakeStoreProduct;
}

// Category → readable label map
const categoryLabel: Record<string, string> = {
  "men's clothing": "Men's Clothing",
  "women's clothing": "Women's Clothing",
  jewelery: "Jewelery",
  electronics: "Electronics",
};

// Category → badge colour
const categoryColor: Record<string, string> = {
  "men's clothing": "#3B82F6",
  "women's clothing": "#EC4899",
  jewelery: "#F59E0B",
  electronics: "#8B5CF6",
};

export function FakeStoreProductCard({ product }: FakeStoreProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const [added, setAdded] = useState(false);
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { addToFakeCart } = useCart();
  const { toast } = useToast();
  
  const inWishlist = isInWishlist(product.id, "fake");

  const color = categoryColor[product.category] ?? "#6B7280";
  const label = categoryLabel[product.category] ?? product.category;

  const handleAdd = (e: MouseEvent) => {
    e.preventDefault();
    addToFakeCart({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
    });
    setAdded(true);
    toast({ title: "Added to cart", description: product.title });
    setTimeout(() => setAdded(false), 1500);
  };

  // Render stars
  const rate = product.rating.rate;
  const stars = [1, 2, 3, 4, 5].map((s) => {
    const filled = rate >= s;
    const half = !filled && rate >= s - 0.5;
    return { s, filled, half };
  });

  return (
    <div className="group bg-white rounded border border-gray-200 hover:shadow-lg transition-shadow duration-200 overflow-hidden flex flex-col h-full relative">
      {/* Category badge */}
      <span
        className="absolute top-2 left-2 z-10 text-white text-[10px] font-bold px-2 py-0.5 rounded-full"
        style={{ backgroundColor: color }}
      >
        {label}
      </span>

      {/* Wishlist toggle */}
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (inWishlist) {
            removeFromWishlist(product.id, "fake");
          } else {
            addToWishlist({
              id: product.id,
              type: "fake",
              title: product.title,
              price: product.price,
              image: product.image,
              rating: product.rating
            });
            toast({ title: "Added to Wishlist", description: product.title });
          }
        }}
        className="absolute top-2 right-2 z-20 bg-white/80 backdrop-blur-sm rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill={inWishlist ? "red" : "none"}
          stroke={inWishlist ? "red" : "currentColor"}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      </button>

      {/* External link icon */}
      <a
        href={`https://fakestoreapi.com/products/${product.id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute top-10 right-2 z-10 bg-white/80 backdrop-blur-sm rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
        title="View on Fake Store"
        onClick={(e) => e.stopPropagation()}
      >
        <ExternalLink size={12} className="text-gray-500" />
      </a>

      {/* Image */}
      <div className="relative overflow-hidden bg-gray-50 aspect-square flex items-center justify-center p-4">
        {imgError ? (
          <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">
            No image
          </div>
        ) : (
          <img
            src={product.image}
            alt={product.title}
            onError={() => setImgError(true)}
            className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        )}
      </div>

      {/* Body */}
      <div className="p-3 flex flex-col flex-1 gap-1">
        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 flex-1">
          {product.title}
        </h3>

        {/* Stars */}
        <div className="flex items-center gap-1 mt-1">
          <div className="flex">
            {stars.map(({ s, filled, half }) => (
              <Star
                key={s}
                size={13}
                style={{ color: "#FF9900" }}
                fill={filled ? "#FF9900" : half ? "#FF9900" : "transparent"}
                strokeWidth={1.5}
              />
            ))}
          </div>
          <span className="text-xs text-blue-600 cursor-pointer hover:text-orange-500">
            {product.rating.count.toLocaleString()}
          </span>
        </div>

        {/* Price */}
        <p className="text-lg font-bold text-gray-900 mt-1">
          ${product.price.toFixed(2)}
        </p>

        {/* Fake Store API badge */}
        <p className="text-[10px] text-gray-400 font-medium tracking-wide uppercase">
          via Fake Store API
        </p>

        {/* Add to Cart (demo) */}
        <button
          onClick={handleAdd}
          style={{ backgroundColor: added ? "#22C55E" : "#FF9900" }}
          className="mt-2 w-full py-1.5 rounded text-sm font-medium text-gray-900 hover:opacity-90 transition-all flex items-center justify-center gap-1"
        >
          <ShoppingCart size={13} />
          {added ? "Added!" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}
