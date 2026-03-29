import { api } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";
import { Order } from "./types";

interface ListOrdersResponse {
  orders: Order[];
}

export const listOrders = api<void, ListOrdersResponse>(
  { expose: true, method: "GET", path: "/orders", auth: true },
  async () => {
    const auth = getAuthData()!;

    const orderRows = await db.queryAll<any>`
      SELECT * FROM orders WHERE user_id = ${auth.userID} ORDER BY created_at DESC
    `;

    const orders: Order[] = [];
    for (const o of orderRows) {
      const itemRows = await db.queryAll<any>`
        SELECT oi.*, p.name as legacy_name, p.image_url as legacy_image
        FROM order_items oi
        LEFT JOIN products p ON oi.product_id = p.id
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
          productId: i.product_id ? Number(i.product_id) : undefined,
          productName: i.product_name || i.legacy_name || "Unknown Product",
          productImageUrl: i.product_image_url || i.legacy_image || "",
          quantity: i.quantity,
          price: i.price,
        })),
        createdAt: o.created_at,
      });
    }

    return { orders };
  }
);
