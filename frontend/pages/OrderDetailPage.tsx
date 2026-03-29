import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "@/components/ui/use-toast";
import type { Order } from "~backend/orders/types";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  processing: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { authedBackend } = useAuth();
  const { toast } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [returnProductId, setReturnProductId] = useState<number | null>(null);
  const [returnReason, setReturnReason] = useState("");
  const [submittingReturn, setSubmittingReturn] = useState(false);

  const fetchOrder = useCallback(async () => {
    if (!id) return;
    try {
      const o = await authedBackend.orders.getOrder({ id: parseInt(id) });
      setOrder(o);
    } finally {
      setLoading(false);
    }
  }, [id, authedBackend]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const handleReturn = async (productId: number) => {
    if (!id || !returnReason.trim()) return;
    setSubmittingReturn(true);
    try {
      await authedBackend.orders.createReturnRequest({ id: parseInt(id), productId, reason: returnReason });
      toast({ title: "Return requested", description: "Your return request has been submitted." });
      setReturnProductId(null);
      setReturnReason("");
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to submit return request", variant: "destructive" });
    } finally {
      setSubmittingReturn(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!order) return null;

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link to="/orders" className="flex items-center gap-1 text-sm text-gray-600 hover:text-orange-600 mb-4">
          <ChevronLeft size={16} />
          Back to Orders
        </Link>

        <div className="bg-white border border-gray-200 rounded overflow-hidden mb-4">
          <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="font-bold text-gray-900">Order #{order.id}</h1>
              <p className="text-sm text-gray-500">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
            </div>
            <span className={`text-sm font-semibold px-3 py-1 rounded-full capitalize ${statusColors[order.status] ?? "bg-gray-100 text-gray-800"}`}>
              {order.status}
            </span>
          </div>

          <div className="p-6 space-y-4">
            {order.items.map((item) => (
              <div key={item.id} className="flex gap-4">
                <img src={item.productImageUrl} alt={item.productName} className="w-16 h-16 object-cover rounded border border-gray-100" />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{item.productName}</p>
                  <p className="text-sm text-gray-500">Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
                  {order.status === "delivered" && (
                    <button
                      onClick={() => setReturnProductId(returnProductId === item.productId ? null : item.productId)}
                      className="text-sm text-orange-600 hover:underline mt-1"
                    >
                      Request Return
                    </button>
                  )}
                  {returnProductId === item.productId && (
                    <div className="mt-2 space-y-2">
                      <textarea
                        value={returnReason}
                        onChange={(e) => setReturnReason(e.target.value)}
                        placeholder="Reason for return..."
                        rows={2}
                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-orange-500"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleReturn(item.productId)}
                          disabled={submittingReturn || !returnReason.trim()}
                          style={{ backgroundColor: "#FF9900" }}
                          className="px-4 py-1.5 rounded text-sm font-medium text-gray-900 hover:opacity-90 disabled:opacity-50"
                        >
                          Submit Return
                        </button>
                        <button
                          onClick={() => setReturnProductId(null)}
                          className="px-4 py-1.5 rounded text-sm border border-gray-300 hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                <p className="font-semibold text-gray-900">${(item.price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
            <div className="border-t border-gray-200 pt-4 flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>${order.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded p-6">
          <h2 className="font-semibold text-gray-900 mb-3">Shipping Address</h2>
          <p className="text-sm text-gray-700">{order.shippingName}</p>
          <p className="text-sm text-gray-700">{order.shippingAddress}</p>
          <p className="text-sm text-gray-700">{order.shippingCity}, {order.shippingState} {order.shippingZip}</p>
          <p className="text-sm text-gray-700">{order.shippingCountry}</p>
        </div>
      </div>
    </div>
  );
}
