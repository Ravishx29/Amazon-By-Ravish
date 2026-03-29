import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";
import { Order } from "../orders/types";

interface RecentOrder {
  id: number;
  userId: string;
  status: string;
  totalAmount: number;
  createdAt: string;
}

interface AdminStatsResponse {
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  totalUsers: number;
  recentOrders: RecentOrder[];
}

export const getAdminStats = api<void, AdminStatsResponse>(
  { expose: true, method: "GET", path: "/admin/stats", auth: true },
  async () => {
    const auth = getAuthData()!;
    if (auth.role !== "admin") {
      throw APIError.permissionDenied("admin access required");
    }

    const productCount = await db.queryRow<{ count: string }>`SELECT COUNT(*) as count FROM products`;
    const orderCount = await db.queryRow<{ count: string }>`SELECT COUNT(*) as count FROM orders`;
    const revenue = await db.queryRow<{ total: string }>`SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE status != 'cancelled'`;
    const userCount = await db.queryRow<{ count: string }>`SELECT COUNT(*) as count FROM users`;

    const recentRows = await db.queryAll<any>`
      SELECT id, user_id, status, total_amount, created_at
      FROM orders
      ORDER BY created_at DESC
      LIMIT 5
    `;

    return {
      totalProducts: parseInt(productCount?.count ?? "0", 10),
      totalOrders: parseInt(orderCount?.count ?? "0", 10),
      totalRevenue: parseFloat(revenue?.total ?? "0"),
      totalUsers: parseInt(userCount?.count ?? "0", 10),
      recentOrders: recentRows.map((r) => ({
        id: Number(r.id),
        userId: r.user_id,
        status: r.status,
        totalAmount: r.total_amount,
        createdAt: r.created_at,
      })),
    };
  }
);
