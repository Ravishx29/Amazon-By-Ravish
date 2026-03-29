import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";

interface AdminUpdateReturnParams {
  id: number;
  status: string;
}

interface ReturnRequest {
  id: number;
  orderId: number;
  productId: number;
  reason: string;
  status: string;
  createdAt: string;
}

export const adminUpdateReturn = api<AdminUpdateReturnParams, ReturnRequest>(
  { expose: true, method: "PUT", path: "/admin/returns/:id", auth: true },
  async (params) => {
    const auth = getAuthData()!;
    if (auth.role !== "admin") {
      throw APIError.permissionDenied("admin access required");
    }

    const validStatuses = ["requested", "approved", "rejected", "completed"];
    if (!validStatuses.includes(params.status)) {
      throw APIError.invalidArgument("invalid status");
    }

    const row = await db.queryRow<any>`
      UPDATE return_requests SET status = ${params.status} WHERE id = ${params.id} RETURNING *
    `;

    if (!row) {
      throw APIError.notFound("return request not found");
    }

    return {
      id: Number(row.id),
      orderId: Number(row.order_id),
      productId: Number(row.product_id),
      reason: row.reason,
      status: row.status,
      createdAt: row.created_at,
    };
  }
);
