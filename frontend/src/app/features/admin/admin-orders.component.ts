import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../core/services/order.service';
import { Order } from '../../core/models/order.models';

const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
const PAYMENT_STATUSES = ['Pending', 'Paid', 'Failed', 'Refunded'];

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
  template: `
    <div class="p-8 space-y-6">
      <div class="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 class="text-2xl font-bold text-white">Orders</h1>
          <p class="text-slate-400 text-sm mt-1">Manage and track all customer orders</p>
        </div>
        <div class="flex gap-2 flex-wrap">
          @for (s of statuses; track s) {
            <button (click)="filterStatus = s === filterStatus ? '' : s; loadOrders()" [class]="filterStatus === s ? 'bg-cyan-600 text-white border-cyan-500' : 'bg-slate-900 text-slate-400 border-slate-700 hover:border-slate-600'" class="border px-3 py-1.5 rounded-lg text-xs font-semibold transition-all">{{ s }}</button>
          }
          @if (filterStatus) {
            <button (click)="filterStatus = ''; loadOrders()" class="bg-slate-800 text-slate-400 hover:text-white border border-slate-700 px-3 py-1.5 rounded-lg text-xs transition-all">Clear</button>
          }
        </div>
      </div>

      @if (loading()) {
        <div class="flex items-center justify-center h-48"><div class="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div></div>
      } @else {
        <div class="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-slate-800 text-left">
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">Order</th>
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">Customer</th>
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">Date</th>
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">Total</th>
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">Status</th>
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">Payment</th>
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800">
              @for (order of orders(); track order.id) {
                <tr class="hover:bg-slate-800/40 transition-colors">
                  <td class="px-5 py-4">
                    <div>
                      <p class="text-white font-semibold">#{{ order.id }}</p>
                      <p class="text-slate-500 text-xs">{{ order.items.length }} item(s)</p>
                    </div>
                  </td>
                  <td class="px-5 py-4">
                    <p class="text-white">{{ order.userName }}</p>
                    <p class="text-slate-500 text-xs">{{ order.shippingCity }}, {{ order.shippingCountry }}</p>
                  </td>
                  <td class="px-5 py-4 text-slate-400 text-xs">{{ order.createdAt | date:'MMM d, y' }}</td>
                  <td class="px-5 py-4 text-white font-semibold">{{ order.totalAmount | currency:'INR':'symbol' }}</td>
                  <td class="px-5 py-4">
                    <span [class]="getStatusClass(order.status)" class="border text-xs font-semibold px-2 py-0.5 rounded-full">{{ order.status }}</span>
                  </td>
                  <td class="px-5 py-4">
                    <span [class]="getPaymentClass(order.paymentStatus)" class="border text-xs font-semibold px-2 py-0.5 rounded-full">{{ order.paymentStatus }}</span>
                  </td>
                  <td class="px-5 py-4">
                    <button (click)="openStatus(order)" class="w-8 h-8 bg-slate-800 hover:bg-cyan-600/30 border border-slate-700 hover:border-cyan-500/50 rounded-lg flex items-center justify-center text-slate-400 hover:text-cyan-400 transition-all">
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                    </button>
                  </td>
                </tr>
              }
              @if (orders().length === 0) {
                <tr><td colspan="7" class="px-5 py-12 text-center text-slate-500">No orders found</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-between text-sm text-slate-400">
          <span>Showing {{ orders().length }} of {{ totalCount() }}</span>
          <div class="flex gap-2">
            <button (click)="prevPage()" [disabled]="page() === 1" class="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg disabled:opacity-40 hover:border-slate-600 transition-colors">Previous</button>
            <span class="px-3 py-1.5 text-white">{{ page() }} / {{ totalPages() }}</span>
            <button (click)="nextPage()" [disabled]="page() >= totalPages()" class="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg disabled:opacity-40 hover:border-slate-600 transition-colors">Next</button>
          </div>
        </div>
      }
    </div>

    <!-- Status Update Modal -->
    @if (selectedOrder()) {
      <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" (click)="closeStatus()">
        <div class="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-sm" (click)="$event.stopPropagation()">
          <div class="px-6 py-5 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h2 class="text-lg font-bold text-white">Update Order #{{ selectedOrder()!.id }}</h2>
              <p class="text-slate-400 text-xs mt-0.5">{{ selectedOrder()!.userName }}</p>
            </div>
            <button (click)="closeStatus()" class="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center text-slate-400 hover:text-white transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <div class="p-6 space-y-4">
            <div>
              <label class="block text-slate-400 text-xs font-semibold mb-2 uppercase tracking-wider">Order Status</label>
              <div class="grid grid-cols-2 gap-2">
                @for (s of statuses; track s) {
                  <button (click)="newStatus = s" [class]="newStatus === s ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400' : 'border-slate-700 text-slate-400 hover:border-slate-600'" class="border rounded-xl py-2.5 text-sm font-semibold transition-all">{{ s }}</button>
                }
              </div>
            </div>
            <div>
              <label class="block text-slate-400 text-xs font-semibold mb-2 uppercase tracking-wider">Payment Status</label>
              <div class="grid grid-cols-2 gap-2">
                @for (p of paymentStatuses; track p) {
                  <button (click)="newPaymentStatus = p" [class]="newPaymentStatus === p ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' : 'border-slate-700 text-slate-400 hover:border-slate-600'" class="border rounded-xl py-2.5 text-sm font-semibold transition-all">{{ p }}</button>
                }
              </div>
            </div>
          </div>
          <div class="px-6 py-4 border-t border-slate-800 flex justify-end gap-3">
            <button (click)="closeStatus()" class="px-4 py-2 text-slate-400 hover:text-white text-sm transition-colors">Cancel</button>
            <button (click)="updateStatus()" [disabled]="saving()" class="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white px-5 py-2 rounded-xl text-sm font-semibold transition-colors">
              @if (saving()) { <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> }
              Update
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class AdminOrdersComponent implements OnInit {
  loading = signal(true);
  saving = signal(false);
  orders = signal<Order[]>([]);
  selectedOrder = signal<Order | null>(null);
  page = signal(1);
  totalCount = signal(0);
  totalPages = signal(1);
  filterStatus = '';
  newStatus = '';
  newPaymentStatus = '';
  statuses = ORDER_STATUSES;
  paymentStatuses = PAYMENT_STATUSES;

  constructor(private orderService: OrderService) {}

  ngOnInit() { this.loadOrders(); }

  loadOrders() {
    this.loading.set(true);
    this.orderService.getAll(this.page(), 15, this.filterStatus || undefined).subscribe({
      next: (res) => {
        this.orders.set(res.orders);
        this.totalCount.set(res.totalCount);
        this.totalPages.set(res.totalPages ?? Math.ceil(res.totalCount / 15));
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  prevPage() { if (this.page() > 1) { this.page.update(p => p - 1); this.loadOrders(); } }
  nextPage() { if (this.page() < this.totalPages()) { this.page.update(p => p + 1); this.loadOrders(); } }

  openStatus(order: Order) {
    this.selectedOrder.set(order);
    this.newStatus = order.status;
    this.newPaymentStatus = order.paymentStatus;
  }
  closeStatus() { this.selectedOrder.set(null); }

  updateStatus() {
    if (!this.selectedOrder()) return;
    this.saving.set(true);
    this.orderService.updateStatus(this.selectedOrder()!.id, { status: this.newStatus, paymentStatus: this.newPaymentStatus }).subscribe({
      next: () => { this.closeStatus(); this.loadOrders(); this.saving.set(false); },
      error: () => this.saving.set(false)
    });
  }

  getStatusClass(status: string) {
    const map: Record<string, string> = {
      'Pending': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      'Processing': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      'Shipped': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      'Delivered': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      'Cancelled': 'bg-red-500/20 text-red-400 border-red-500/30',
    };
    return map[status] ?? 'bg-slate-700 text-slate-300 border-slate-600';
  }

  getPaymentClass(status: string) {
    const map: Record<string, string> = {
      'Paid': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      'Pending': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      'Failed': 'bg-red-500/20 text-red-400 border-red-500/30',
      'Refunded': 'bg-slate-500/20 text-slate-400 border-slate-500/30',
    };
    return map[status] ?? 'bg-slate-700 text-slate-300 border-slate-600';
  }
}
