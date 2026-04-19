import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OrderService } from '../../core/services/order.service';
import { Order } from '../../core/models/order.models';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="max-w-5xl mx-auto px-6 py-12 min-h-screen">
      <h1 class="text-3xl font-black text-slate-800 mb-8 flex items-center gap-3">
        <svg class="w-8 h-8 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/>
        </svg>
        My Orders
      </h1>

      @if (loading()) {
        <div class="space-y-4">
          @for (i of [1,2,3]; track i) {
            <div class="skeleton h-28 rounded-2xl"></div>
          }
        </div>
      } @else if (orders().length === 0) {
        <div class="text-center py-24">
          <div class="w-24 h-24 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <svg class="w-12 h-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
            </svg>
          </div>
          <h2 class="text-2xl font-bold text-slate-700 mb-2">No orders yet</h2>
          <p class="text-slate-400 mb-6">Start shopping to place your first order</p>
          <a routerLink="/products" class="btn-primary">Browse Products</a>
        </div>
      } @else {
        <div class="space-y-4">
          @for (order of orders(); track order.id) {
            <a [routerLink]="['/orders', order.id]"
              class="card p-6 flex flex-col md:flex-row items-start md:items-center gap-4 hover:border-indigo-200 border-2 border-transparent transition-colors cursor-pointer block">
              <div class="flex-1">
                <div class="flex items-center gap-3 mb-1">
                  <p class="font-bold text-slate-800">Order #{{ order.id }}</p>
                  <span [class]="getStatusClass(order.status)" class="text-xs font-semibold px-2.5 py-0.5 rounded-full">{{ order.status }}</span>
                </div>
                <p class="text-slate-400 text-sm">{{ order.createdAt | date:'medium' }}</p>
                <p class="text-slate-500 text-sm mt-1">{{ order.items?.length || 0 }} items • {{ order.shippingAddress }}</p>
              </div>
              <div class="text-right">
                <p class="text-xl font-black text-indigo-600">₹{{ order.totalAmount | number:'1.2-2' }}</p>
                <span class="text-xs text-slate-400">{{ order.paymentStatus }}</span>
              </div>
            </a>
          }
        </div>
      }
    </div>
  `
})
export class OrdersComponent implements OnInit {
  orders = signal<Order[]>([]);
  loading = signal(true);

  constructor(private orderService: OrderService) {}

  ngOnInit() {
    this.orderService.getMyOrders().subscribe({
      next: o => { this.orders.set(o); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  getStatusClass(status: string) {
    const map: Record<string, string> = {
      'Pending': 'bg-amber-100 text-amber-700',
      'Processing': 'bg-blue-100 text-blue-700',
      'Shipped': 'bg-indigo-100 text-indigo-700',
      'Delivered': 'bg-emerald-100 text-emerald-700',
      'Cancelled': 'bg-red-100 text-red-600'
    };
    return map[status] ?? 'bg-slate-100 text-slate-600';
  }
}
