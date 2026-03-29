import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";
import { Order } from "./types";

interface GetOrderParams {
  id: number;
}

export const getOrder = api<GetOrderParams, Order>(
  { expose: true, method: "GET", path: "/orders/:id", auth: true },
  async (params) => {
    const auth = getAuthData()!;

    const o = await db.queryRow<any>`
      SELECT * FROM orders WHERE id = ${params.id}
    `;

    if (!o) {
      throw APIError.notFound("order not found");
    }

    if (o.user_id !== auth.userID && auth.role !== "admin") {
      throw APIError.permissionDenied("access denied");
    }

    const itemRows = await db.queryAll<any>`
      SELECT oi.*, p.name as legacy_name, p.image_url as legacy_image
      FROM order_items oi
      LEFT JOIN products p ON oi.product_id = p.id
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
        productId: i.product_id ? Number(i.product_id) : undefined,
        productName: i.product_name || i.legacy_name || "Unknown Product",
        productImageUrl: i.product_image_url || i.legacy_image || "",
        quantity: i.quantity,
        price: i.price,
      })),
      createdAt: o.created_at,
    };
  }
);
