import { api } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";
import { CartItem } from "./types";

interface GetCartResponse {
  items: CartItem[];
  total: number;
}

export const getCart = api<void, GetCartResponse>(
  { expose: true, method: "GET", path: "/cart", auth: true },
  async () => {
    const auth = getAuthData()!;

    const rows = await db.queryAll<any>`
      SELECT ci.id, ci.user_id, ci.product_id, ci.quantity, ci.created_at,
             p.name as product_name, p.image_url as product_image_url,
             p.price as product_price, p.stock_quantity
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = ${auth.userID}
      ORDER BY ci.created_at DESC
    `;

    const items: CartItem[] = rows.map((r) => ({
      id: Number(r.id),
      userId: r.user_id,
      productId: Number(r.product_id),
      productName: r.product_name,
      productImageUrl: r.product_image_url ?? "",
      productPrice: r.product_price,
      stockQuantity: r.stock_quantity,
      quantity: r.quantity,
      createdAt: r.created_at,
    }));

    const total = items.reduce((sum, item) => sum + item.productPrice * item.quantity, 0);

    return { items, total };
  }
);
