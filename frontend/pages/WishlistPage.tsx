import { Heart, Trash2, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { useWishlist } from "../hooks/useWishlist";
import { StarRating } from "../components/StarRating";

export function WishlistPage() {
  const { wishlist, removeFromWishlist } = useWishlist();

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="max-w-[1500px] mx-auto px-4 py-8">
        <div className="flex items-center gap-2 mb-6">
          <Heart size={20} className="text-red-500 fill-red-500" />
          <h1 className="text-2xl font-bold text-gray-900">Your Wishlist</h1>
          <span className="text-gray-500 text-lg ml-2">({wishlist.length} items)</span>
        </div>

        {wishlist.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded p-12 text-center">
            <Heart size={48} className="mx-auto text-gray-300 mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Your wishlist is empty</h2>
            <p className="text-gray-500 mb-6">
              Explore products and click the heart icon to save them here for later.
            </p>
            <Link
              to="/products"
              style={{ backgroundColor: "#FF9900" }}
              className="inline-block px-6 py-2 rounded font-bold text-gray-900 hover:opacity-90"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {wishlist.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                className="bg-white border border-gray-200 rounded p-4 flex flex-col relative group hover:shadow-lg transition-shadow"
              >
                <button
                  onClick={() => removeFromWishlist(item.id, item.type)}
                  className="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors z-10 p-1 bg-white/80 rounded-full"
                  title="Remove from Wishlist"
                >
                  <Trash2 size={16} />
                </button>

                {item.type === "fake" && (
                  <span className="absolute top-2 left-2 z-10 text-[10px] text-white bg-gray-800 px-2 py-0.5 rounded-full uppercase font-bold tracking-wide">
                    External API
                  </span>
                )}

                <div className="aspect-square flex items-center justify-center p-2 mb-3">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>

                <div className="flex-1 flex flex-col">
                  {item.type === "local" ? (
                    <Link
                      to={`/products/${item.id}`}
                      className="text-sm font-medium text-gray-900 mb-1 hover:text-orange-600 line-clamp-2"
                    >
                      {item.title}
                    </Link>
                  ) : (
                    <a
                      href={`https://fakestoreapi.com/products/${item.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-gray-900 mb-1 hover:text-orange-600 line-clamp-2 flex gap-1 group/link"
                    >
                      {item.title}
                      <ExternalLink size={12} className="opacity-0 group-hover/link:opacity-100 transition-opacity flex-shrink-0 mt-1" />
                    </a>
                  )}

                  {item.rating && (
                    <div className="flex items-center gap-1 mt-1 mb-2 opacity-80">
                      <StarRating
                        rating={typeof item.rating === "number" ? item.rating : item.rating?.rate || 0}
                        reviewCount={item.rating?.count || 0}
                        size={12}
                      />
                    </div>
                  )}

                  <div className="mt-auto">
                    <span className="text-lg font-bold text-gray-900">
                      ${item.price.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
