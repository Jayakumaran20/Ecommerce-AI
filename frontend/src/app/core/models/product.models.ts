export interface Product {
  id: number; name: string; description: string; aiGeneratedDescription?: string;
  price: number; discountedPrice?: number; effectivePrice: number;
  stock: number; categoryId: number; categoryName: string;
  imageUrl?: string; tags?: string; brand?: string; sku?: string;
  averageRating: number; totalReviews: number; isActive: boolean; isFeatured: boolean; createdAt: string;
}
export interface ProductList { products: Product[]; totalCount: number; page: number; pageSize: number; totalPages: number; }
export interface Category { id: number; name: string; description?: string; imageUrl?: string; }
export interface ProductQuery { page?: number; pageSize?: number; searchTerm?: string; categoryId?: number; minPrice?: number; maxPrice?: number; sortBy?: string; sortDescending?: boolean; featured?: boolean; }
export interface CreateProduct { name: string; description: string; price: number; discountedPrice?: number; stock: number; categoryId: number; imageUrl?: string; tags?: string; brand?: string; sku?: string; isFeatured?: boolean; generateAIDescription?: boolean; }
export interface Review { id: number; userId: number; userName: string; productId: number; rating: number; comment: string; sentimentScore?: number; sentimentLabel?: string; isVerifiedPurchase: boolean; createdAt: string; }
export interface CreateReview { productId: number; rating: number; comment: string; }
