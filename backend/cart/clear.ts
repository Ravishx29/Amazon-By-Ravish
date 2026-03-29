import { api } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";

export const clearCart = api<void, void>(
  { expose: true, method: "DELETE", path: "/cart", auth: true },
  async () => {
    const auth = getAuthData()!;
    await db.exec`DELETE FROM cart_items WHERE user_id = ${auth.userID}`;
  }
);
