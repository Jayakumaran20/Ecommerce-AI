import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Order, CreateOrderDto, OrderList } from '../models/order.models';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private base = `${environment.apiUrl}/orders`;
  constructor(private http: HttpClient) {}

  create(dto: CreateOrderDto) { return this.http.post<Order>(this.base, dto); }
  getMyOrders() { return this.http.get<Order[]>(`${this.base}/my-orders`); }
  getById(id: number) { return this.http.get<Order>(`${this.base}/${id}`); }
  getAll(page = 1, pageSize = 20, status?: string) {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);
    if (status) params = params.set('status', status);
    return this.http.get<OrderList>(this.base, { params });
  }
  updateStatus(id: number, body: { status: string; paymentStatus?: string }) {
    return this.http.put<Order>(`${this.base}/${id}/status`, body);
  }
}
