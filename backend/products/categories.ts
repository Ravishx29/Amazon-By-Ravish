import { api } from "encore.dev/api";
import db from "../db";
import { Category } from "./types";

interface ListCategoriesResponse {
  categories: Category[];
}

export const listCategories = api<void, ListCategoriesResponse>(
  { expose: true, method: "GET", path: "/categories" },
  async () => {
    const rows = await db.queryAll<any>`SELECT * FROM categories ORDER BY name`;
    const categories: Category[] = rows.map((r) => ({
      id: Number(r.id),
      name: r.name,
      slug: r.slug,
      imageUrl: r.image_url ?? "",
    }));
    return { categories };
  }
);
