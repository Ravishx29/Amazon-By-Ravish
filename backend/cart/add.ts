import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";
import { CartItem } from "./types";

interface AddToCartRequest {
  productId: number;
  quantity: number;
}

export const addToCart = api<AddToCartRequest, CartItem>(
  { expose: true, method: "POST", path: "/cart", auth: true },
  async (req) => {
    const auth = getAuthData()!;

    const product = await db.queryRow<any>`SELECT * FROM products WHERE id = ${req.productId}`;
    if (!product) {
      throw APIError.notFound("product not found");
    }

    if (product.stock_quantity < req.quantity) {
      throw APIError.failedPrecondition("insufficient stock");
    }

    const existing = await db.queryRow<any>`
      SELECT * FROM cart_items WHERE user_id = ${auth.userID} AND product_id = ${req.productId}
    `;

    let row: any;
    if (existing) {
      row = await db.queryRow<any>`
        UPDATE cart_items SET quantity = quantity + ${req.quantity}
        WHERE user_id = ${auth.userID} AND product_id = ${req.productId}
        RETURNING *
      `;
    } else {
      row = await db.queryRow<any>`
        INSERT INTO cart_items (user_id, product_id, quantity)
        VALUES (${auth.userID}, ${req.productId}, ${req.quantity})
        RETURNING *
      `;
    }

    return {
      id: Number(row!.id),
      userId: row!.user_id,
      productId: Number(row!.product_id),
      productName: product.name,
      productImageUrl: product.image_url ?? "",
      productPrice: product.price,
      stockQuantity: product.stock_quantity,
      quantity: row!.quantity,
      createdAt: row!.created_at,
    };
  }
);
