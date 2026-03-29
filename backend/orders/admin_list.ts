import { api, APIError, Query } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";
import { Order } from "./types";

interface AdminListOrdersParams {
  page?: Query<number>;
  limit?: Query<number>;
}

interface AdminListOrdersResponse {
  orders: Order[];
  total: number;
}

export const adminListOrders = api<AdminListOrdersParams, AdminListOrdersResponse>(
  { expose: true, method: "GET", path: "/admin/orders", auth: true },
  async (params) => {
    const auth = getAuthData()!;
    if (auth.role !== "admin") {
      throw APIError.permissionDenied("admin access required");
    }

    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const offset = (page - 1) * limit;

    const countRow = await db.queryRow<{ count: string }>`SELECT COUNT(*) as count FROM orders`;
    const total = parseInt(countRow?.count ?? "0", 10);

    const orderRows = await db.queryAll<any>`
      SELECT * FROM orders ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}
    `;

    const orders: Order[] = [];
    for (const o of orderRows) {
      const itemRows = await db.queryAll<any>`
        SELECT oi.*, p.name as product_name, p.image_url
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ${Number(o.id)}
      `;
      orders.push({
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
      });
    }

    return { orders, total };
  }
);
