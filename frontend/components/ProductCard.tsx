import { Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import { StarRating } from "./StarRating";
import type { Product } from "~backend/products/types";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../hooks/useWishlist";
import { useToast } from "@/components/ui/use-toast";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, loading } = useCart();
  const { wishlist, addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { toast } = useToast();
  
  const inWishlist = isInWishlist(product.id, "local");
  const discount =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      await addToCart(product.id);
      toast({ title: "Added to cart", description: product.name });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to add to cart", variant: "destructive" });
    }
  };

  return (
    <Link to={`/products/${product.id}`} className="group block h-full">
      <div className="bg-white rounded border border-gray-200 hover:shadow-lg transition-shadow duration-200 w-full h-full flex flex-col relative overflow-hidden">
        
        {/* Wishlist toggle */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (inWishlist) {
              removeFromWishlist(product.id, "local");
            } else {
              addToWishlist({
                id: product.id,
                type: "local",
                title: product.name,
                price: product.price,
                image: product.imageUrl,
              });
              toast({ title: "Added to Wishlist", description: product.name });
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

        <div className="relative overflow-hidden bg-gray-50 aspect-square">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {discount && (
            <span className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded">
              -{discount}%
            </span>
          )}
        </div>
        <div className="p-3 flex flex-col flex-1">
          <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1 flex-1">{product.name}</h3>
          <StarRating rating={product.rating} reviewCount={product.reviewCount} size={14} />
          <div className="mt-2">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-gray-900">${product.price.toFixed(2)}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-gray-500 line-through">${product.originalPrice.toFixed(2)}</span>
              )}
            </div>
            {product.stockQuantity === 0 ? (
              <span className="text-red-600 text-xs">Out of Stock</span>
            ) : product.stockQuantity < 10 ? (
              <span className="text-orange-600 text-xs">Only {product.stockQuantity} left</span>
            ) : (
              <span className="text-green-600 text-xs">In Stock</span>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            disabled={loading || product.stockQuantity === 0}
            style={{ backgroundColor: "#FF9900" }}
            className="mt-3 w-full py-1.5 rounded text-sm font-medium text-gray-900 hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center justify-center gap-1"
          >
            <ShoppingCart size={14} />
            Add to Cart
          </button>
        </div>
      </div>
    </Link>
  );
}
