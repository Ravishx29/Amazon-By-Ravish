import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";
import { Product } from "./types";

interface UpdateProductParams {
  id: number;
  name?: string;
  description?: string;
  price?: number;
  originalPrice?: number;
  categoryId?: number;
  imageUrl?: string;
  images?: string[];
  stockQuantity?: number;
  isFeatured?: boolean;
}

export const updateProduct = api<UpdateProductParams, Product>(
  { expose: true, method: "PUT", path: "/admin/products/:id", auth: true },
  async (params) => {
    const auth = getAuthData()!;
    if (auth.role !== "admin") {
      throw APIError.permissionDenied("admin access required");
    }

    const existing = await db.queryRow<any>`SELECT * FROM products WHERE id = ${params.id}`;
    if (!existing) {
      throw APIError.notFound("product not found");
    }

    const row = await db.queryRow<any>`
      UPDATE products SET
        name = COALESCE(${params.name ?? null}, name),
        description = COALESCE(${params.description ?? null}, description),
        price = COALESCE(${params.price ?? null}, price),
        original_price = CASE WHEN ${params.originalPrice ?? null}::DOUBLE PRECISION IS NOT NULL THEN ${params.originalPrice ?? null} ELSE original_price END,
        category_id = COALESCE(${params.categoryId ?? null}, category_id),
        image_url = COALESCE(${params.imageUrl ?? null}, image_url),
        images = COALESCE(${params.images ?? null}, images),
        stock_quantity = COALESCE(${params.stockQuantity ?? null}, stock_quantity),
        is_featured = COALESCE(${params.isFeatured ?? null}, is_featured)
      WHERE id = ${params.id}
      RETURNING *
    `;

    const catRow = await db.queryRow<any>`SELECT name FROM categories WHERE id = ${row!.category_id}`;

    return {
      id: Number(row!.id),
      name: row!.name,
      description: row!.description ?? "",
      price: row!.price,
      originalPrice: row!.original_price ?? null,
      categoryId: Number(row!.category_id),
      categoryName: catRow?.name ?? "",
      imageUrl: row!.image_url ?? "",
      images: row!.images ?? [],
      stockQuantity: row!.stock_quantity,
      rating: row!.rating,
      reviewCount: row!.review_count,
      isFeatured: row!.is_featured,
      createdAt: row!.created_at,
    };
  }
);
