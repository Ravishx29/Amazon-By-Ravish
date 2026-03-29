import { api } from "encore.dev/api";
import db from "../db";
import { Product } from "./types";

interface FeaturedProductsResponse {
  products: Product[];
}

export const getFeaturedProducts = api<void, FeaturedProductsResponse>(
  { expose: true, method: "GET", path: "/products/featured" },
  async () => {
    const rows = await db.queryAll<any>`
      SELECT p.id, p.name, p.description, p.price, p.original_price,
             p.category_id, c.name as category_name, p.image_url, p.images,
             p.stock_quantity, p.rating, p.review_count, p.is_featured,
             p.created_at
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_featured = TRUE
      ORDER BY p.review_count DESC
      LIMIT 8
    `;

    const products: Product[] = rows.map((r) => ({
      id: Number(r.id),
      name: r.name,
      description: r.description ?? "",
      price: r.price,
      originalPrice: r.original_price ?? null,
      categoryId: Number(r.category_id),
      categoryName: r.category_name ?? "",
      imageUrl: r.image_url ?? "",
      images: r.images ?? [],
      stockQuantity: r.stock_quantity,
      rating: r.rating,
      reviewCount: r.review_count,
      isFeatured: r.is_featured,
      createdAt: r.created_at,
    }));

    return { products };
  }
);
