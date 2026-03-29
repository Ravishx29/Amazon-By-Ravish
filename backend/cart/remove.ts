import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";

interface RemoveCartItemParams {
  id: number;
}

export const removeCartItem = api<RemoveCartItemParams, void>(
  { expose: true, method: "DELETE", path: "/cart/:id", auth: true },
  async (params) => {
    const auth = getAuthData()!;

    const existing = await db.queryRow<any>`
      SELECT id FROM cart_items WHERE id = ${params.id} AND user_id = ${auth.userID}
    `;

    if (!existing) {
      throw APIError.notFound("cart item not found");
    }

    await db.exec`DELETE FROM cart_items WHERE id = ${params.id} AND user_id = ${auth.userID}`;
  }
);
