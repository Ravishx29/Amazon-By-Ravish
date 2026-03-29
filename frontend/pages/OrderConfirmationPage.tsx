import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { CheckCircle, Package, Mail } from "lucide-react";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { useAuth } from "../hooks/useAuth";
import type { Order } from "~backend/orders/types";

export function OrderConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const { authedBackend } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    authedBackend.orders.getOrder({ id: parseInt(id) })
      .then((o) => setOrder(o))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white border border-gray-200 rounded p-8 text-center mb-6">
          <CheckCircle size={56} className="mx-auto mb-4 text-green-500" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Order Placed!</h1>
          <p className="text-gray-600 mb-1">Thank you for your order.</p>
          <p className="text-gray-500 text-sm mb-6">Order #{order?.id || id}</p>

          <div className="bg-green-50 border border-green-200 rounded p-4 flex items-center justify-center gap-3 text-green-800 max-w-md mx-auto">
            <Mail size={20} className="text-green-600" />
            <p className="font-medium text-sm">An order confirmation email has been sent to your registered email address.</p>
          </div>
        </div>

        {order && (
          <div className="bg-white border border-gray-200 rounded p-6 mb-4">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Package size={18} />
              Order Details
            </h2>
            <div className="space-y-3 mb-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-sm">
                  <img src={item.productImageUrl} alt={item.productName} className="w-12 h-12 object-cover rounded border border-gray-100" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{item.productName}</p>
                    <p className="text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-200 pt-3 flex justify-between font-bold">
              <span>Total</span>
              <span>${order.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        )}

        <div className="flex gap-3 justify-center">
          <Link
            to="/orders"
            className="px-6 py-2.5 border border-gray-300 rounded text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            View Orders
          </Link>
          <Link
            to="/"
            style={{ backgroundColor: "#FF9900" }}
            className="px-6 py-2.5 rounded text-sm font-medium text-gray-900 hover:opacity-90"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
