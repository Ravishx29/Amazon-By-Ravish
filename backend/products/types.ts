export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  originalPrice: number | null;
  categoryId: number;
  categoryName: string;
  imageUrl: string;
  images: string[];
  stockQuantity: number;
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  createdAt: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  imageUrl: string;
}
