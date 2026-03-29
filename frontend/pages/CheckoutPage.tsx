import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { useToast } from "@/components/ui/use-toast";
import { Lock } from "lucide-react";

interface ShippingForm {
  shippingName: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingZip: string;
  shippingCountry: string;
}

export function CheckoutPage() {
  const { authedBackend } = useAuth();
  const { fetchCartCount, clearFakeCart, fakeCartItems } = useCart();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<ShippingForm>({
    shippingName: "",
    shippingAddress: "",
    shippingCity: "",
    shippingState: "",
    shippingZip: "",
    shippingCountry: "US",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let orderId = `DEMO-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      try {
        // Try to place legitimate backend order if local DB products exist
        const order = await authedBackend.orders.createOrder({
          ...form,
          fakeItems: fakeCartItems,
        });
        orderId = order.id.toString();
      } catch (err: any) {
        // Fallback gracefully for demo mode fake products or offline backend
        console.warn("Falling back to demo order ID", err);
        
        const mockOrder = {
          id: orderId,
          userId: "demo-user",
          status: "processing",
          totalAmount: fakeCartItems.reduce((acc, item) => acc + item.price * item.quantity, 0),
          ...form,
          items: fakeCartItems.map((item, index) => ({
            id: index,
            orderId: orderId,
            productId: item.id,
            productName: item.title,
            productImageUrl: item.image,
            quantity: item.quantity,
            price: item.price
          })),
          createdAt: new Date().toISOString()
        };
        const existingDemoOrders = JSON.parse(localStorage.getItem("demoOrders") || "[]");
        localStorage.setItem("demoOrders", JSON.stringify([mockOrder, ...existingDemoOrders]));
      }
      clearFakeCart();
      await fetchCartCount();
      navigate(`/order-confirmation/${orderId}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center gap-2 mb-6">
          <Lock size={18} style={{ color: "#FF9900" }} />
          <h1 className="text-2xl font-bold text-gray-900">Secure Checkout</h1>
        </div>

        <div className="bg-white border border-gray-200 rounded p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Shipping Address</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                name="shippingName"
                value={form.shippingName}
                onChange={handleChange}
                required
                placeholder="John Doe"
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input
                type="text"
                name="shippingAddress"
                value={form.shippingAddress}
                onChange={handleChange}
                required
                placeholder="123 Main St"
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-orange-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                <input
                  type="text"
                  name="shippingCity"
                  value={form.shippingCity}
                  onChange={handleChange}
                  required
                  placeholder="New York"
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                <input
                  type="text"
                  name="shippingState"
                  value={form.shippingState}
                  onChange={handleChange}
                  required
                  placeholder="NY"
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code</label>
                <input
                  type="text"
                  name="shippingZip"
                  value={form.shippingZip}
                  onChange={handleChange}
                  required
                  placeholder="10001"
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                <select
                  name="shippingCountry"
                  value={form.shippingCountry}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-orange-500"
                >
                  <option value="US">United States</option>
                  <option value="CA">Canada</option>
                  <option value="GB">United Kingdom</option>
                  <option value="AU">Australia</option>
                </select>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4 mt-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Method</h3>
              <div className="bg-gray-50 border border-gray-200 rounded p-4 space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded">VISA</span>
                  <span className="bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded">MC</span>
                  <span className="text-xs text-gray-500">(Demo Mode)</span>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name on card</label>
                  <input
                    type="text"
                    required
                    placeholder="John Doe"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-orange-500 bg-white"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Card number</label>
                  <input
                    type="text"
                    required
                    pattern="[0-9\s]{13,19}"
                    placeholder="0000 0000 0000 0000"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-orange-500 bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Expiration date</label>
                    <input
                      type="text"
                      required
                      placeholder="MM/YY"
                      pattern="(0[1-9]|1[0-2])\/[0-9]{2}"
                      className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-orange-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">CVC</label>
                    <input
                      type="text"
                      required
                      pattern="[0-9]{3,4}"
                      placeholder="123"
                      className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-orange-500 bg-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{ backgroundColor: "#FF9900" }}
              className="w-full py-3 rounded font-bold text-gray-900 hover:opacity-90 disabled:opacity-50 transition-opacity mt-4"
            >
              {loading ? "Placing Order..." : "Place Your Order"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
