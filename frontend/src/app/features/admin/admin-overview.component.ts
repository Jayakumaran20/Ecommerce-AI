import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdminService, DashboardStats } from '../../core/services/admin.service';

@Component({
  selector: 'app-admin-overview',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe, RouterModule],
  template: `
    <div class="p-8 space-y-8">
      <!-- Header -->
      <div>
        <h1 class="text-2xl font-bold text-white">Dashboard</h1>
        <p class="text-slate-400 text-sm mt-1">Welcome back — here's what's happening today.</p>
      </div>

      @if (loading()) {
        <div class="flex items-center justify-center h-64">
          <div class="w-10 h-10 border-2 border-amber-400 border-t-transparent rounded-full animate-spin"></div>
        </div>
      }

      @if (stats()) {
        <!-- KPI Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors">
            <div class="flex items-center justify-between mb-4">
              <p class="text-slate-400 text-sm font-medium">Total Revenue</p>
              <div class="w-9 h-9 bg-amber-500/15 rounded-xl flex items-center justify-center">
                <svg class="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
            </div>
            <p class="text-3xl font-bold text-white">{{ stats()!.statistics.totalRevenue | currency:'INR':'symbol' }}</p>
            <p class="text-emerald-400 text-xs mt-1 font-medium">From paid orders</p>
          </div>

          <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors">
            <div class="flex items-center justify-between mb-4">
              <p class="text-slate-400 text-sm font-medium">Total Orders</p>
              <div class="w-9 h-9 bg-cyan-500/15 rounded-xl flex items-center justify-center">
                <svg class="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
              </div>
            </div>
            <p class="text-3xl font-bold text-white">{{ stats()!.statistics.totalOrders }}</p>
            <p class="text-slate-500 text-xs mt-1">{{ stats()!.statistics.pendingOrders }} pending</p>
          </div>

          <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors">
            <div class="flex items-center justify-between mb-4">
              <p class="text-slate-400 text-sm font-medium">Active Products</p>
              <div class="w-9 h-9 bg-indigo-500/15 rounded-xl flex items-center justify-center">
                <svg class="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
              </div>
            </div>
            <p class="text-3xl font-bold text-white">{{ stats()!.statistics.totalProducts }}</p>
            <p class="text-slate-500 text-xs mt-1">In catalog</p>
          </div>

          <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors">
            <div class="flex items-center justify-between mb-4">
              <p class="text-slate-400 text-sm font-medium">Active Users</p>
              <div class="w-9 h-9 bg-emerald-500/15 rounded-xl flex items-center justify-center">
                <svg class="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
              </div>
            </div>
            <p class="text-3xl font-bold text-white">{{ stats()!.statistics.totalUsers }}</p>
            <p class="text-slate-500 text-xs mt-1">Registered accounts</p>
          </div>
        </div>

        <!-- Order Status Overview -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div class="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center gap-4">
            <div class="w-12 h-12 bg-yellow-500/15 rounded-2xl flex items-center justify-center flex-shrink-0">
              <svg class="w-6 h-6 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </div>
            <div>
              <p class="text-slate-400 text-sm">Pending</p>
              <p class="text-2xl font-bold text-white">{{ stats()!.statistics.pendingOrders }}</p>
            </div>
          </div>
          <div class="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center gap-4">
            <div class="w-12 h-12 bg-blue-500/15 rounded-2xl flex items-center justify-center flex-shrink-0">
              <svg class="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
            </div>
            <div>
              <p class="text-slate-400 text-sm">Processing</p>
              <p class="text-2xl font-bold text-white">{{ stats()!.statistics.processingOrders }}</p>
            </div>
          </div>
          <div class="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center gap-4">
            <div class="w-12 h-12 bg-emerald-500/15 rounded-2xl flex items-center justify-center flex-shrink-0">
              <svg class="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
            </div>
            <div>
              <p class="text-slate-400 text-sm">Delivered</p>
              <p class="text-2xl font-bold text-white">{{ stats()!.statistics.deliveredOrders }}</p>
            </div>
          </div>
        </div>

        <!-- Recent Orders -->
        <div class="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div class="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <h2 class="text-white font-semibold">Recent Orders</h2>
            <a routerLink="/admin/orders" class="text-amber-400 hover:text-amber-300 text-sm font-medium transition-colors">View all →</a>
          </div>
          <div class="divide-y divide-slate-800">
            @for (order of stats()!.recentOrders; track order.id) {
              <div class="px-6 py-4 flex items-center justify-between hover:bg-slate-800/50 transition-colors">
                <div class="flex items-center gap-3">
                  <div class="w-9 h-9 bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 text-xs font-bold">#{{ order.id }}</div>
                  <div>
                    <p class="text-white text-sm font-medium">Order #{{ order.id }}</p>
                    <p class="text-slate-500 text-xs">{{ order.createdAt | date:'MMM d, y' }}</p>
                  </div>
                </div>
                <div class="flex items-center gap-4">
                  <span [class]="getStatusClass(order.status)" class="text-xs font-semibold px-2.5 py-1 rounded-full">{{ order.status }}</span>
                  <span class="text-white font-semibold text-sm">{{ order.totalAmount | currency:'INR':'symbol' }}</span>
                </div>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `
})
export class AdminOverviewComponent implements OnInit {
  loading = signal(true);
  stats = signal<DashboardStats | null>(null);

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.adminService.getDashboard().subscribe({
      next: (data) => { this.stats.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  getStatusClass(status: string) {
    const map: Record<string, string> = {
      'Pending': 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
      'Processing': 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
      'Shipped': 'bg-purple-500/20 text-purple-400 border border-purple-500/30',
      'Delivered': 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
      'Cancelled': 'bg-red-500/20 text-red-400 border border-red-500/30',
    };
    return map[status] ?? 'bg-slate-700 text-slate-300';
  }
}
