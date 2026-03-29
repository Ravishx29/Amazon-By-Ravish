import { api, APIError } from "encore.dev/api";
import db from "../db";
import { Product } from "./types";

interface GetProductParams {
  id: number;
}

export const getProduct = api<GetProductParams, Product>(
  { expose: true, method: "GET", path: "/products/:id" },
  async (params) => {
    const row = await db.queryRow<any>`
      SELECT p.id, p.name, p.description, p.price, p.original_price,
             p.category_id, c.name as category_name, p.image_url, p.images,
             p.stock_quantity, p.rating, p.review_count, p.is_featured,
             p.created_at
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ${params.id}
    `;

    if (!row) {
      throw APIError.notFound("product not found");
    }

    return {
      id: Number(row.id),
      name: row.name,
      description: row.description ?? "",
      price: row.price,
      originalPrice: row.original_price ?? null,
      categoryId: Number(row.category_id),
      categoryName: row.category_name ?? "",
      imageUrl: row.image_url ?? "",
      images: row.images ?? [],
      stockQuantity: row.stock_quantity,
      rating: row.rating,
      reviewCount: row.review_count,
      isFeatured: row.is_featured,
      createdAt: row.created_at,
    };
  }
);
