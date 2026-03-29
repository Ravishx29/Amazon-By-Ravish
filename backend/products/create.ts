import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";
import { Product } from "./types";

interface CreateProductRequest {
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  categoryId: number;
  imageUrl: string;
  images?: string[];
  stockQuantity: number;
  isFeatured?: boolean;
}

export const createProduct = api<CreateProductRequest, Product>(
  { expose: true, method: "POST", path: "/admin/products", auth: true },
  async (req) => {
    const auth = getAuthData()!;
    if (auth.role !== "admin") {
      throw APIError.permissionDenied("admin access required");
    }

    const row = await db.queryRow<any>`
      INSERT INTO products (name, description, price, original_price, category_id, image_url, images, stock_quantity, is_featured)
      VALUES (${req.name}, ${req.description}, ${req.price}, ${req.originalPrice ?? null}, ${req.categoryId}, ${req.imageUrl}, ${req.images ?? []}, ${req.stockQuantity}, ${req.isFeatured ?? false})
      RETURNING *
    `;

    const catRow = await db.queryRow<any>`SELECT name FROM categories WHERE id = ${req.categoryId}`;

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
