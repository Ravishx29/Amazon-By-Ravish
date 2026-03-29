import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import db from "../db";
import { Product } from "./types";

interface ListProductsParams {
  search?: Query<string>;
  category?: Query<string>;
  minPrice?: Query<number>;
  maxPrice?: Query<number>;
  page?: Query<number>;
  limit?: Query<number>;
}

interface ListProductsResponse {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
}

export const listProducts = api<ListProductsParams, ListProductsResponse>(
  { expose: true, method: "GET", path: "/products" },
  async (params) => {
    const page = params.page ?? 1;
    const limit = params.limit ?? 12;
    const offset = (page - 1) * limit;

    const conditions: string[] = ["1=1"];
    const queryParams: (string | number)[] = [];
    let idx = 1;

    if (params.search) {
      conditions.push(`(p.name ILIKE $${idx} OR p.description ILIKE $${idx})`);
      queryParams.push(`%${params.search}%`);
      idx++;
    }

    if (params.category) {
      conditions.push(`c.slug = $${idx}`);
      queryParams.push(params.category);
      idx++;
    }

    if (params.minPrice !== undefined) {
      conditions.push(`p.price >= $${idx}`);
      queryParams.push(params.minPrice);
      idx++;
    }

    if (params.maxPrice !== undefined) {
      conditions.push(`p.price <= $${idx}`);
      queryParams.push(params.maxPrice);
      idx++;
    }

    const whereClause = conditions.join(" AND ");

    const countQuery = `
      SELECT COUNT(*) as count
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE ${whereClause}
    `;

    const countRow = await db.rawQueryRow<{ count: string }>(countQuery, ...queryParams);
    const total = parseInt(countRow?.count ?? "0", 10);

    const selectQuery = `
      SELECT p.id, p.name, p.description, p.price, p.original_price,
             p.category_id, c.name as category_name, p.image_url, p.images,
             p.stock_quantity, p.rating, p.review_count, p.is_featured,
             p.created_at
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE ${whereClause}
      ORDER BY p.created_at DESC
      LIMIT $${idx} OFFSET $${idx + 1}
    `;

    queryParams.push(limit, offset);
    const rows = await db.rawQueryAll<any>(selectQuery, ...queryParams);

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

    return {
      products,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }
);
