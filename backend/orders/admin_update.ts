import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";
import { Order } from "./types";

interface AdminUpdateOrderParams {
  id: number;
  status: string;
}

export const adminUpdateOrderStatus = api<AdminUpdateOrderParams, Order>(
  { expose: true, method: "PUT", path: "/admin/orders/:id/status", auth: true },
  async (params) => {
    const auth = getAuthData()!;
    if (auth.role !== "admin") {
      throw APIError.permissionDenied("admin access required");
    }

    const validStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
    if (!validStatuses.includes(params.status)) {
      throw APIError.invalidArgument("invalid status");
    }

    const o = await db.queryRow<any>`
      UPDATE orders SET status = ${params.status} WHERE id = ${params.id} RETURNING *
    `;

    if (!o) {
      throw APIError.notFound("order not found");
    }

    const itemRows = await db.queryAll<any>`
      SELECT oi.*, p.name as product_name, p.image_url
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ${params.id}
    `;

    return {
      id: Number(o.id),
      userId: o.user_id,
      status: o.status,
      totalAmount: o.total_amount,
      shippingName: o.shipping_name,
      shippingAddress: o.shipping_address,
      shippingCity: o.shipping_city,
      shippingState: o.shipping_state,
      shippingZip: o.shipping_zip,
      shippingCountry: o.shipping_country,
      items: itemRows.map((i) => ({
        id: Number(i.id),
        orderId: Number(i.order_id),
        productId: Number(i.product_id),
        productName: i.product_name,
        productImageUrl: i.image_url ?? "",
        quantity: i.quantity,
        price: i.price,
      })),
      createdAt: o.created_at,
    };
  }
);
