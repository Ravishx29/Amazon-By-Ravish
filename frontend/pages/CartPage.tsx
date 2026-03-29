import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { useToast } from "@/components/ui/use-toast";
import type { CartItem } from "~backend/cart/types";

export function CartPage() {
  const { authedBackend } = useAuth();
  const { fetchCartCount, fakeCartItems, updateFakeCartQuantity, removeFromFakeCart } = useCart();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [items, setItems] = useState<CartItem[]>([]);
  const [backendTotal, setBackendTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchCart = useCallback(async () => {
    try {
      const res = await authedBackend.cart.getCart();
      setItems(res.items);
      setBackendTotal(res.total);
    } catch {
      setItems([]);
      setBackendTotal(0);
    } finally {
      setLoading(false);
    }
  }, [authedBackend]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const handleUpdateQty = async (id: number, quantity: number) => {
    try {
      await authedBackend.cart.updateCartItem({ id, quantity });
      await fetchCart();
      await fetchCartCount();
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to update quantity", variant: "destructive" });
    }
  };

  const handleRemove = async (id: number) => {
    try {
      await authedBackend.cart.removeCartItem({ id });
      await fetchCart();
      await fetchCartCount();
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to remove item", variant: "destructive" });
    }
  };

  const fakeTotal = fakeCartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = backendTotal + fakeTotal;
  const isCartEmpty = items.length === 0 && fakeCartItems.length === 0;
  const totalItemsCount = items.reduce((s, i) => s + i.quantity, 0) + fakeCartItems.reduce((s, i) => s + i.quantity, 0);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="max-w-[1500px] mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Shopping Cart</h1>

        {isCartEmpty ? (
          <div className="bg-white rounded border border-gray-200 p-12 text-center">
            <ShoppingCart size={48} className="mx-auto text-gray-300 mb-4" />
            <h2 className="text-xl font-semibold text-gray-700 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-6">Add items to get started</p>
            <Link
              to="/products"
              style={{ backgroundColor: "#FF9900" }}
              className="inline-block px-6 py-2.5 rounded text-gray-900 font-medium hover:opacity-90 transition-opacity"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 space-y-4">
              {items.map((item) => (
                <div key={item.id} className="bg-white border border-gray-200 rounded p-4 flex gap-4">
                  <Link to={`/products/${item.productId}`}>
                    <img
                      src={item.productImageUrl}
                      alt={item.productName}
                      className="w-24 h-24 object-cover rounded border border-gray-100"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link to={`/products/${item.productId}`}>
                      <h3 className="font-medium text-gray-900 hover:text-orange-600 line-clamp-2 mb-1">
                        {item.productName}
                      </h3>
                    </Link>
                    <div className="text-green-600 text-sm mb-3">In Stock</div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="flex items-center border border-gray-300 rounded overflow-hidden">
                        <button
                          onClick={() => item.quantity > 1 ? handleUpdateQty(item.id, item.quantity - 1) : handleRemove(item.id)}
                          className="px-3 py-1.5 hover:bg-gray-100 text-gray-600"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="px-3 py-1.5 text-sm font-medium border-x border-gray-300">{item.quantity}</span>
                        <button
                          onClick={() => handleUpdateQty(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.stockQuantity}
                          className="px-3 py-1.5 hover:bg-gray-100 text-gray-600 disabled:opacity-50"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <button
                        onClick={() => handleRemove(item.id)}
                        className="text-red-500 hover:text-red-700 text-sm flex items-center gap-1"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-lg text-gray-900">${(item.productPrice * item.quantity).toFixed(2)}</p>
                    <p className="text-sm text-gray-500">${item.productPrice.toFixed(2)} each</p>
                  </div>
                </div>
              ))}

              {fakeCartItems.map((item) => (
                <div key={`fake-${item.id}`} className="bg-white border border-gray-200 rounded p-4 flex gap-4">
                  <a href={`https://fakestoreapi.com/products/${item.id}`} target="_blank" rel="noopener noreferrer">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-24 h-24 object-contain rounded border border-gray-100 p-1"
                    />
                  </a>
                  <div className="flex-1 min-w-0">
                    <a href={`https://fakestoreapi.com/products/${item.id}`} target="_blank" rel="noopener noreferrer">
                      <h3 className="font-medium text-gray-900 hover:text-orange-600 line-clamp-2 mb-1">
                        {item.title}
                      </h3>
                    </a>
                    <div className="text-green-600 text-[10px] font-bold uppercase tracking-wide mb-3">Via Fake Store API</div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="flex items-center border border-gray-300 rounded overflow-hidden">
                        <button
                          onClick={() => updateFakeCartQuantity(item.id, item.quantity - 1)}
                          className="px-3 py-1.5 hover:bg-gray-100 text-gray-600"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="px-3 py-1.5 text-sm font-medium border-x border-gray-300">{item.quantity}</span>
                        <button
                          onClick={() => updateFakeCartQuantity(item.id, item.quantity + 1)}
                          className="px-3 py-1.5 hover:bg-gray-100 text-gray-600"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromFakeCart(item.id)}
                        className="text-red-500 hover:text-red-700 text-sm flex items-center gap-1"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-lg text-gray-900">${(item.price * item.quantity).toFixed(2)}</p>
                    <p className="text-sm text-gray-500">${item.price.toFixed(2)} each</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:w-72 flex-shrink-0">
              <div className="bg-white border border-gray-200 rounded p-4 sticky top-24">
                <p className="text-lg mb-4">
                  Subtotal ({totalItemsCount} items):{" "}
                  <strong>${total.toFixed(2)}</strong>
                </p>
                <button
                  onClick={() => navigate("/checkout")}
                  style={{ backgroundColor: "#FF9900" }}
                  className="w-full py-2.5 rounded text-gray-900 font-medium hover:opacity-90 transition-opacity"
                >
                  Proceed to Checkout
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
