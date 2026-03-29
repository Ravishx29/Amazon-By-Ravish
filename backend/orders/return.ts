import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";

interface CreateReturnParams {
  id: number;
  productId: number;
  reason: string;
}

interface ReturnRequest {
  id: number;
  orderId: number;
  productId: number;
  reason: string;
  status: string;
  createdAt: string;
}

export const createReturnRequest = api<CreateReturnParams, ReturnRequest>(
  { expose: true, method: "POST", path: "/orders/:id/return", auth: true },
  async (params) => {
    const auth = getAuthData()!;

    const order = await db.queryRow<any>`SELECT * FROM orders WHERE id = ${params.id}`;
    if (!order) {
      throw APIError.notFound("order not found");
    }

    if (order.user_id !== auth.userID) {
      throw APIError.permissionDenied("access denied");
    }

    if (order.status !== "delivered") {
      throw APIError.failedPrecondition("order must be delivered to request a return");
    }

    const row = await db.queryRow<any>`
      INSERT INTO return_requests (order_id, product_id, reason)
      VALUES (${params.id}, ${params.productId}, ${params.reason})
      RETURNING *
    `;

    return {
      id: Number(row!.id),
      orderId: Number(row!.order_id),
      productId: Number(row!.product_id),
      reason: row!.reason,
      status: row!.status,
      createdAt: row!.created_at,
    };
  }
);
