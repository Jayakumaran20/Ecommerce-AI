import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Cart, AddToCartDto, UpdateCartItemDto } from '../models/cart.models';

@Injectable({ providedIn: 'root' })
export class CartService {
  private base = `${environment.apiUrl}/cart`;
  private _cart = signal<Cart | null>(null);

  readonly cart = this._cart.asReadonly();
  readonly itemCount = computed(() => this._cart()?.totalItems ?? 0);
  readonly total = computed(() => this._cart()?.subTotal ?? 0);

  constructor(private http: HttpClient) {}

  load() { return this.http.get<Cart>(this.base).pipe(tap(c => this._cart.set(c))); }

  addItem(dto: AddToCartDto) {
    return this.http.post<Cart>(`${this.base}/items`, dto).pipe(tap(c => this._cart.set(c)));
  }

  updateItem(productId: number, dto: UpdateCartItemDto) {
    return this.http.put<Cart>(`${this.base}/items/${productId}`, dto).pipe(tap(c => this._cart.set(c)));
  }

  removeItem(productId: number) {
    return this.http.delete<Cart>(`${this.base}/items/${productId}`).pipe(tap(c => this._cart.set(c)));
  }

  clear() { return this.http.delete(this.base).pipe(tap(() => this._cart.set(null))); }

  reset() { this._cart.set(null); }
}
