import { useEffect, useState, useCallback } from "react";
import { Sidebar } from "../components/Sidebar";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "@/components/ui/use-toast";

interface ReturnRequestDetail {
  id: number;
  orderId: number;
  productId: number;
  productName: string;
  userId: string;
  reason: string;
  status: string;
  createdAt: string;
}

const statusColors: Record<string, string> = {
  requested: "bg-yellow-100 text-yellow-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  completed: "bg-blue-100 text-blue-800",
};

export function AdminReturns() {
  const { authedBackend } = useAuth();
  const { toast } = useToast();
  const [returns, setReturns] = useState<ReturnRequestDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const fetchReturns = useCallback(async () => {
    const res = await authedBackend.orders.adminListReturns();
    setReturns(res.returns);
  }, [authedBackend]);

  useEffect(() => {
    fetchReturns().finally(() => setLoading(false));
  }, [fetchReturns]);

  const handleUpdate = async (id: number, status: string) => {
    setUpdatingId(id);
    try {
      await authedBackend.orders.adminUpdateReturn({ id, status });
      toast({ title: "Return request updated" });
      await fetchReturns();
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to update return", variant: "destructive" });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 p-8 overflow-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Return Requests</h1>

        {loading ? (
          <LoadingSpinner />
        ) : returns.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded p-12 text-center text-gray-500">
            No return requests yet
          </div>
        ) : (
          <div className="bg-white rounded border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-left">
                    <th className="px-4 py-3 font-medium">ID</th>
                    <th className="px-4 py-3 font-medium">Order</th>
                    <th className="px-4 py-3 font-medium">Product</th>
                    <th className="px-4 py-3 font-medium">User</th>
                    <th className="px-4 py-3 font-medium">Reason</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {returns.map((r) => (
                    <tr key={r.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">#{r.id}</td>
                      <td className="px-4 py-3 text-gray-600">#{r.orderId}</td>
                      <td className="px-4 py-3 max-w-[150px] truncate text-gray-900">{r.productName}</td>
                      <td className="px-4 py-3 text-gray-600">{r.userId}</td>
                      <td className="px-4 py-3 max-w-[200px] truncate text-gray-600">{r.reason}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusColors[r.status] ?? "bg-gray-100 text-gray-800"}`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{new Date(r.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        {r.status === "requested" && (
                          <div className="flex gap-1">
                            <button
                              disabled={updatingId === r.id}
                              onClick={() => handleUpdate(r.id, "approved")}
                              className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium hover:bg-green-200 disabled:opacity-50"
                            >
                              Approve
                            </button>
                            <button
                              disabled={updatingId === r.id}
                              onClick={() => handleUpdate(r.id, "rejected")}
                              className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-medium hover:bg-red-200 disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                        {r.status === "approved" && (
                          <button
                            disabled={updatingId === r.id}
                            onClick={() => handleUpdate(r.id, "completed")}
                            className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium hover:bg-blue-200 disabled:opacity-50"
                          >
                            Complete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
