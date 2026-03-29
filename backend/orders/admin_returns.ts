import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";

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

interface AdminListReturnsResponse {
  returns: ReturnRequestDetail[];
}

export const adminListReturns = api<void, AdminListReturnsResponse>(
  { expose: true, method: "GET", path: "/admin/returns", auth: true },
  async () => {
    const auth = getAuthData()!;
    if (auth.role !== "admin") {
      throw APIError.permissionDenied("admin access required");
    }

    const rows = await db.queryAll<any>`
      SELECT rr.*, p.name as product_name, o.user_id
      FROM return_requests rr
      JOIN products p ON rr.product_id = p.id
      JOIN orders o ON rr.order_id = o.id
      ORDER BY rr.created_at DESC
    `;

    return {
      returns: rows.map((r) => ({
        id: Number(r.id),
        orderId: Number(r.order_id),
        productId: Number(r.product_id),
        productName: r.product_name,
        userId: r.user_id,
        reason: r.reason,
        status: r.status,
        createdAt: r.created_at,
      })),
    };
  }
);
