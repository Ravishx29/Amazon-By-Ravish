export interface CartItem {
  id: number;
  userId: string;
  productId: number;
  productName: string;
  productImageUrl: string;
  productPrice: number;
  stockQuantity: number;
  quantity: number;
  createdAt: string;
}
