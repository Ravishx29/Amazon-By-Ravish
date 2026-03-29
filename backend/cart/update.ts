import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";
import { CartItem } from "./types";

interface UpdateCartItemParams {
  id: number;
  quantity: number;
}

export const updateCartItem = api<UpdateCartItemParams, CartItem>(
  { expose: true, method: "PUT", path: "/cart/:id", auth: true },
  async (params) => {
    const auth = getAuthData()!;

    if (params.quantity < 1) {
      throw APIError.invalidArgument("quantity must be at least 1");
    }

    const existing = await db.queryRow<any>`
      SELECT ci.*, p.name as product_name, p.image_url, p.price, p.stock_quantity
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.id = ${params.id} AND ci.user_id = ${auth.userID}
    `;

    if (!existing) {
      throw APIError.notFound("cart item not found");
    }

    if (existing.stock_quantity < params.quantity) {
      throw APIError.failedPrecondition("insufficient stock");
    }

    const row = await db.queryRow<any>`
      UPDATE cart_items SET quantity = ${params.quantity}
      WHERE id = ${params.id} AND user_id = ${auth.userID}
      RETURNING *
    `;

    return {
      id: Number(row!.id),
      userId: row!.user_id,
      productId: Number(row!.product_id),
      productName: existing.product_name,
      productImageUrl: existing.image_url ?? "",
      productPrice: existing.price,
      stockQuantity: existing.stock_quantity,
      quantity: row!.quantity,
      createdAt: row!.created_at,
    };
  }
);
