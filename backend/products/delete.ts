import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";

interface DeleteProductParams {
  id: number;
}

export const deleteProduct = api<DeleteProductParams, void>(
  { expose: true, method: "DELETE", path: "/admin/products/:id", auth: true },
  async (params) => {
    const auth = getAuthData()!;
    if (auth.role !== "admin") {
      throw APIError.permissionDenied("admin access required");
    }

    const existing = await db.queryRow<any>`SELECT id FROM products WHERE id = ${params.id}`;
    if (!existing) {
      throw APIError.notFound("product not found");
    }

    await db.exec`DELETE FROM cart_items WHERE product_id = ${params.id}`;
    await db.exec`DELETE FROM order_items WHERE product_id = ${params.id}`;
    await db.exec`DELETE FROM products WHERE id = ${params.id}`;
  }
);
