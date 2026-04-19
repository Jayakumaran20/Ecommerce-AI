import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Product, ProductList, Category, ProductQuery, CreateProduct, Review, CreateReview } from '../models/product.models';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private base = `${environment.apiUrl}/products`;

  constructor(private http: HttpClient) {}

  getProducts(query: ProductQuery = {}) {
    let params = new HttpParams();
    if (query.page) params = params.set('page', query.page);
    if (query.pageSize) params = params.set('pageSize', query.pageSize);
    if (query.searchTerm) params = params.set('searchTerm', query.searchTerm);
    if (query.categoryId) params = params.set('categoryId', query.categoryId);
    if (query.minPrice !== undefined) params = params.set('minPrice', query.minPrice);
    if (query.maxPrice !== undefined) params = params.set('maxPrice', query.maxPrice);
    if (query.sortBy) params = params.set('sortBy', query.sortBy);
    if (query.sortDescending) params = params.set('sortDescending', query.sortDescending);
    if (query.featured) params = params.set('featured', query.featured);
    return this.http.get<ProductList>(this.base, { params });
  }

  getFeatured(count = 8) {
    return this.http.get<Product[]>(`${this.base}/featured`, { params: { count } });
  }

  getById(id: number) { return this.http.get<Product>(`${this.base}/${id}`); }

  create(dto: CreateProduct) { return this.http.post<Product>(this.base, dto); }
  update(id: number, dto: Partial<CreateProduct>) { return this.http.put<Product>(`${this.base}/${id}`, dto); }
  delete(id: number) { return this.http.delete(`${this.base}/${id}`); }

  getCategories() { return this.http.get<Category[]>(`${environment.apiUrl}/categories`); }
  createCategory(dto: { name: string; description?: string; imageUrl?: string }) {
    return this.http.post<Category>(`${environment.apiUrl}/categories`, dto);
  }
  updateCategory(id: number, dto: { name: string; description?: string; imageUrl?: string }) {
    return this.http.put<Category>(`${environment.apiUrl}/categories/${id}`, dto);
  }
  deleteCategory(id: number) { return this.http.delete(`${environment.apiUrl}/categories/${id}`); }

  suggestPrice(productName: string, category: string, description?: string) {
    return this.http.post<any>(`${environment.apiUrl}/ai/suggest-price`, { productName, category, description });
  }

  getReviews(productId: number) { return this.http.get<Review[]>(`${environment.apiUrl}/reviews/product/${productId}`); }
  createReview(dto: CreateReview) { return this.http.post<Review>(`${environment.apiUrl}/reviews`, dto); }
  deleteReview(id: number) { return this.http.delete(`${environment.apiUrl}/reviews/${id}`); }
}
