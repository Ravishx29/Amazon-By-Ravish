import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ShoppingCart, Zap, ChevronRight, Heart } from "lucide-react";
import { StarRating } from "../components/StarRating";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../hooks/useWishlist";
import { useToast } from "@/components/ui/use-toast";
import backend from "~backend/client";
import type { Product } from "~backend/products/types";

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { authedBackend } = useAuth();
  const { fetchCartCount } = useCart();
  const { wishlist, addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { toast } = useToast();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    if (!id) return;
    backend.products.getProduct({ id: parseInt(id) }).then((p) => {
      setProduct(p);
    }).catch(() => {
      navigate("/404");
    }).finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!product) return;
    setAddingToCart(true);
    try {
      await authedBackend.cart.addToCart({ productId: product.id, quantity });
      await fetchCartCount();
      toast({ title: "Added to cart!", description: product.name });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to add to cart", variant: "destructive" });
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate("/cart");
  };

  if (loading) return <LoadingSpinner />;
  if (!product) return null;

  const images = product.images?.length > 0 ? product.images : [product.imageUrl];
  const discount =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null;

  const inWishlist = isInWishlist(product.id, "local");

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-[1500px] mx-auto px-4 py-6">
        <nav className="flex items-center gap-1 text-sm text-gray-500 mb-6">
          <a href="/" className="hover:text-orange-600">Home</a>
          <ChevronRight size={14} />
          <a href="/products" className="hover:text-orange-600">Products</a>
          <ChevronRight size={14} />
          <span className="text-gray-900 truncate max-w-xs">{product.name}</span>
        </nav>

        <div className="flex flex-col md:flex-row gap-8">
          <div className="md:w-2/5">
            <div className="border border-gray-200 rounded overflow-hidden mb-3 aspect-square">
              <img
                src={images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`border-2 rounded overflow-hidden flex-shrink-0 w-16 h-16 ${
                      selectedImage === i ? "border-orange-500" : "border-gray-200"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="md:flex-1">
            <h1 className="text-xl font-semibold text-gray-900 mb-2">{product.name}</h1>
            <div className="flex items-center gap-3 mb-3">
              <StarRating rating={product.rating} reviewCount={product.reviewCount} size={18} />
            </div>
            <div className="border-t border-gray-200 pt-4 mb-4">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-gray-900">${product.price.toFixed(2)}</span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <>
                    <span className="text-gray-500 line-through text-lg">${product.originalPrice.toFixed(2)}</span>
                    <span className="text-red-600 font-semibold">Save {discount}%</span>
                  </>
                )}
              </div>
            </div>
            <div className="mb-4">
              {product.stockQuantity === 0 ? (
                <span className="text-red-600 font-semibold text-lg">Out of Stock</span>
              ) : product.stockQuantity < 10 ? (
                <span className="text-orange-600 font-semibold">Only {product.stockQuantity} left in stock</span>
              ) : (
                <span className="text-green-600 font-semibold text-lg">In Stock</span>
              )}
            </div>
            <div className="mb-4">
              <p className="text-gray-700 text-sm leading-relaxed">{product.description}</p>
            </div>
            <div className="flex items-center gap-3 mb-4">
              <label className="text-sm font-medium text-gray-700">Qty:</label>
              <select
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value))}
                className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-orange-500"
              >
                {Array.from({ length: Math.min(product.stockQuantity, 10) }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
            <div className="space-y-3 max-w-sm">
              <button
                onClick={handleAddToCart}
                disabled={addingToCart || product.stockQuantity === 0}
                style={{ backgroundColor: "#FF9900" }}
                className="w-full py-2.5 rounded-full font-medium text-gray-900 hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2 transition-opacity"
              >
                <ShoppingCart size={18} />
                Add to Cart
              </button>
              <button
                onClick={handleBuyNow}
                disabled={product.stockQuantity === 0}
                style={{ backgroundColor: "#FFA41C" }}
                className="w-full py-2.5 rounded-full font-medium text-gray-900 hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2 transition-opacity"
              >
                <Zap size={18} />
                Buy Now
              </button>
              
              <button
                onClick={() => {
                  if (inWishlist) {
                    removeFromWishlist(product.id, "local");
                    toast({ title: "Removed from Wishlist", description: product.name });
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
                className={`w-full py-2.5 rounded-full font-medium border flex items-center justify-center gap-2 transition-colors ${
                  inWishlist 
                    ? "bg-red-50 border-red-200 text-red-600 hover:bg-red-100" 
                    : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                <Heart size={18} fill={inWishlist ? "currentColor" : "none"} className={inWishlist ? "text-red-500" : ""} />
                {inWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
              </button>
            </div>
            <div className="mt-6 border border-gray-200 rounded p-4 text-sm text-gray-600 space-y-2">
              <div><span className="font-medium">Category:</span> {product.categoryName}</div>
              <div><span className="font-medium">Ships from:</span> Amazon Warehouse</div>
              <div><span className="font-medium">Returns:</span> 30-day return policy</div>
            </div>
          </div>
        </div>

        {/* ── Customer Reviews Section (Data Only Demo) ── */}
        <div className="mt-16 border-t border-gray-200 pt-8 max-w-4xl">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Customer Reviews</h2>
          <div className="flex flex-col md:flex-row gap-8">
            <div className="md:w-1/3">
              <div className="flex items-center gap-2 mb-2">
                <StarRating rating={product.rating} reviewCount={0} size={24} />
                <span className="text-xl font-medium text-gray-900">{product.rating.toFixed(1)} out of 5</span>
              </div>
              <p className="text-gray-500 text-sm mb-6">{product.reviewCount} global ratings</p>
              
              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map((stars) => {
                  // Fake distribution
                  const pct = stars === 5 ? 70 : stars === 4 ? 15 : stars === 3 ? 10 : stars === 2 ? 3 : 2;
                  return (
                    <div key={stars} className="flex items-center gap-3 text-sm">
                      <span className="text-blue-600 hover:text-orange-600 hover:underline cursor-pointer w-12">{stars} star</span>
                      <div className="flex-1 h-4 bg-gray-200 rounded border border-gray-300 overflow-hidden">
                        <div className="h-full bg-orange-400" style={{ width: `${pct}%` }}></div>
                      </div>
                      <span className="text-gray-600 w-8 text-right">{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="md:w-2/3 space-y-6">
              <h3 className="font-bold text-lg text-gray-900">Top reviews from United States</h3>
              {[
                { 
                  name: "Alex", 
                  title: "Exactly what I was looking for", 
                  rating: 5, 
                  date: "Reviewed in the United States on March 15, 2026",
                  text: "I've been looking for something like this for a while and the quality is fantastic. Shipping was incredibly fast. Highly recommend!" 
                },
                { 
                  name: "Sarah Jenkins", 
                  title: "Great value for the price", 
                  rating: 4, 
                  date: "Reviewed in the United States on February 28, 2026",
                  text: "Good solid product. Has held up well after a few weeks of use. Giving it four stars just because the packaging was a bit damaged when it arrived, but the item itself was safe." 
                },
                { 
                  name: "Amazon Customer", 
                  title: "Decent, but could be better", 
                  rating: 3, 
                  date: "Reviewed in the United States on January 10, 2026",
                  text: "It does exactly what it says it does. Not blown away by the build quality but for the price point you can't really complain too much. It gets the job done." 
                }
              ].map((review, i) => (
                <div key={i} className="mb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold">
                      {review.name.charAt(0)}
                    </div>
                    <span className="font-medium text-sm text-gray-900">{review.name}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    <StarRating rating={review.rating} reviewCount={0} size={14} />
                    <span className="font-bold text-sm text-gray-900" style={{ marginLeft: "-2px" }}>{review.title}</span>
                  </div>
                  <p className="text-xs text-gray-500 mb-2">{review.date}</p>
                  <p className="text-sm text-gray-800 leading-relaxed mb-2">{review.text}</p>
                  <div className="text-xs text-gray-500 flex gap-2">
                    <button className="border border-gray-300 rounded px-3 py-1 hover:bg-gray-50">Helpful</button>
                    <button className="px-2 hover:underline">Report abuse</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
