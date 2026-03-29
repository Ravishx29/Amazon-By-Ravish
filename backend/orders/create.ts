import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";
import { Order } from "./types";

export interface FakeCartItem {
  id: number;
  title: string;
  price: number;
  image: string;
  quantity: number;
}

interface CreateOrderRequest {
  shippingName: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingZip: string;
  shippingCountry: string;
  fakeItems?: FakeCartItem[];
}

export const createOrder = api<CreateOrderRequest, Order>(
  { expose: true, method: "POST", path: "/orders", auth: true },
  async (req) => {
    const auth = getAuthData()!;

    const cartRows = await db.queryAll<any>`
      SELECT ci.id, ci.product_id, ci.quantity,
             p.name as product_name, p.image_url, p.price, p.stock_quantity
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = ${auth.userID}
    `;

    const fakeItems = req.fakeItems || [];

    if (cartRows.length === 0 && fakeItems.length === 0) {
      throw APIError.failedPrecondition("cart is empty");
    }

    for (const item of cartRows) {
      if (item.stock_quantity < item.quantity) {
        throw APIError.failedPrecondition(`insufficient stock for ${item.product_name}`);
      }
    }

    const localTotal = cartRows.reduce(
      (sum: number, item: any) => sum + item.price * item.quantity,
      0
    );
    const fakeTotal = fakeItems.reduce(
      (sum: number, item: any) => sum + item.price * item.quantity,
      0
    );
    
    const totalAmount = localTotal + fakeTotal;

    const orderRow = await db.queryRow<any>`
      INSERT INTO orders (user_id, total_amount, shipping_name, shipping_address, shipping_city, shipping_state, shipping_zip, shipping_country)
      VALUES (${auth.userID}, ${totalAmount}, ${req.shippingName}, ${req.shippingAddress}, ${req.shippingCity}, ${req.shippingState}, ${req.shippingZip}, ${req.shippingCountry})
      RETURNING *
    `;

    const orderId = Number(orderRow!.id);
    const orderItems = [];

    for (const item of cartRows) {
      const oi = await db.queryRow<any>`
        INSERT INTO order_items (order_id, product_id, product_name, product_image_url, quantity, price)
        VALUES (${orderId}, ${Number(item.product_id)}, ${item.product_name}, ${item.image_url ?? ""}, ${item.quantity}, ${item.price})
        RETURNING *
      `;
      await db.exec`UPDATE products SET stock_quantity = stock_quantity - ${item.quantity} WHERE id = ${Number(item.product_id)}`;
      orderItems.push({
        id: Number(oi!.id),
        orderId,
        productId: Number(oi!.product_id),
        productName: oi!.product_name,
        productImageUrl: oi!.product_image_url,
        quantity: oi!.quantity,
        price: oi!.price,
      });
    }

    for (const item of fakeItems) {
      const oi = await db.queryRow<any>`
        INSERT INTO order_items (order_id, product_name, product_image_url, quantity, price)
        VALUES (${orderId}, ${item.title}, ${item.image}, ${item.quantity}, ${item.price})
        RETURNING *
      `;
      orderItems.push({
        id: Number(oi!.id),
        orderId,
        productName: oi!.product_name,
        productImageUrl: oi!.product_image_url,
        quantity: oi!.quantity,
        price: oi!.price,
      });
    }

    await db.exec`DELETE FROM cart_items WHERE user_id = ${auth.userID}`;

    return {
      id: orderId,
      userId: auth.userID,
      status: orderRow!.status,
      totalAmount: orderRow!.total_amount,
      shippingName: orderRow!.shipping_name,
      shippingAddress: orderRow!.shipping_address,
      shippingCity: orderRow!.shipping_city,
      shippingState: orderRow!.shipping_state,
      shippingZip: orderRow!.shipping_zip,
      shippingCountry: orderRow!.shipping_country,
      items: orderItems,
      createdAt: orderRow!.created_at,
    };
  }
);
