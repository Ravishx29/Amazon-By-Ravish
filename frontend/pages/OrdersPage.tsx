import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { useAuth } from "../hooks/useAuth";
import type { Order } from "~backend/orders/types";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  processing: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export function OrdersPage() {
  const { authedBackend } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    try {
      let backendOrders: Order[] = [];
      try {
        const res = await authedBackend.orders.listOrders();
        backendOrders = res.orders;
      } catch (err) {
        console.warn("Backend offline, utilizing demo orders only.");
      }
      
      const demoOrders = JSON.parse(localStorage.getItem("demoOrders") || "[]");
      setOrders([...backendOrders, ...demoOrders]);
    } finally {
      setLoading(false);
    }
  }, [authedBackend]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Orders</h1>

        {orders.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded p-12 text-center">
            <Package size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg mb-4">No orders yet</p>
            <Link
              to="/products"
              style={{ backgroundColor: "#FF9900" }}
              className="inline-block px-6 py-2.5 rounded text-gray-900 font-medium hover:opacity-90"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white border border-gray-200 rounded overflow-hidden">
                <div className="bg-gray-50 border-b border-gray-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-6 text-sm">
                    <div>
                      <p className="text-gray-500 text-xs">ORDER PLACED</p>
                      <p className="font-medium">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs">TOTAL</p>
                      <p className="font-medium">${order.totalAmount.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs">ORDER #</p>
                      <p className="font-medium">{order.id}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${statusColors[order.status] ?? "bg-gray-100 text-gray-800"}`}>
                    {order.status}
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex flex-wrap gap-4 mb-4">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 text-sm">
                        <img src={item.productImageUrl} alt={item.productName} className="w-12 h-12 object-cover rounded border border-gray-100" />
                        <div>
                          <p className="font-medium text-gray-900 text-xs line-clamp-1 max-w-[180px]">{item.productName}</p>
                          <p className="text-gray-500 text-xs">Qty: {item.quantity}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      to={`/orders/${order.id}`}
                      className="px-4 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50 text-gray-700"
                    >
                      View Details
                    </Link>
                    {order.status === "delivered" && (
                      <Link
                        to={`/orders/${order.id}`}
                        className="px-4 py-1.5 text-sm border border-orange-400 rounded text-orange-600 hover:bg-orange-50"
                      >
                        Return Items
                      </Link>
                    )}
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
