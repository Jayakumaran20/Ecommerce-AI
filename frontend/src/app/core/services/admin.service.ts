import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface DashboardStats {
  statistics: {
    totalUsers: number; totalProducts: number; totalOrders: number;
    totalRevenue: number; pendingOrders: number; processingOrders: number; deliveredOrders: number;
  };
  recentOrders: { id: number; userId: number; status: string; totalAmount: number; createdAt: string }[];
}

export interface AdminUser {
  id: number; firstName: string; lastName: string; email: string;
  role: string; isActive: boolean; createdAt: string; orderCount: number;
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private base = `${environment.apiUrl}/admin`;
  constructor(private http: HttpClient) {}

  getDashboard() { return this.http.get<DashboardStats>(`${this.base}/dashboard`); }
  getUsers() { return this.http.get<AdminUser[]>(`${this.base}/users`); }
  toggleUserStatus(id: number) { return this.http.put<any>(`${this.base}/users/${id}/toggle-status`, {}); }
  makeAdmin(id: number) { return this.http.put<any>(`${this.base}/users/${id}/make-admin`, {}); }
}
