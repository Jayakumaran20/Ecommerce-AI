import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { OrderService } from '../../core/services/order.service';
import { Order } from '../../core/models/order.models';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="max-w-4xl mx-auto px-6 py-12 min-h-screen">
      @if (loading()) {
        <div class="space-y-4">
          <div class="skeleton h-12 rounded-xl w-1/3"></div>
          <div class="skeleton h-48 rounded-2xl"></div>
          <div class="skeleton h-64 rounded-2xl"></div>
        </div>
      } @else if (order()) {
        <div class="flex items-center justify-between mb-8">
          <div>
            <h1 class="text-3xl font-black text-slate-800">Order #{{ order()!.id }}</h1>
            <p class="text-slate-400 mt-1">{{ order()!.createdAt | date:'full' }}</p>
          </div>
          <span [class]="getStatusClass(order()!.status)" class="px-4 py-2 rounded-full font-semibold text-sm">{{ order()!.status }}</span>
        </div>

        <div class="grid md:grid-cols-3 gap-6 mb-6">
          <div class="card p-5">
            <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Payment</p>
            <p class="font-semibold text-slate-700">{{ order()!.paymentStatus }}</p>
          </div>
          <div class="card p-5">
            <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Shipping To</p>
            <p class="font-semibold text-slate-700 text-sm">{{ order()!.shippingAddress }}</p>
          </div>
          <div class="card p-5">
            <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Order Total</p>
            <p class="text-2xl font-black text-indigo-600">₹{{ order()!.totalAmount | number:'1.2-2' }}</p>
          </div>
        </div>

        <div class="card p-6">
          <h2 class="font-bold text-slate-800 mb-4">Items Ordered</h2>
          <div class="space-y-4">
            @for (item of order()!.items; track item.id) {
              <div class="flex items-center gap-4 py-3 border-b border-slate-100 last:border-0">
                <div class="w-16 h-16 bg-slate-100 rounded-xl flex-shrink-0"></div>
                <div class="flex-1">
                  <p class="font-semibold text-slate-700">{{ item.productName }}</p>
                  <p class="text-slate-400 text-sm">Qty: {{ item.quantity }}</p>
                </div>
                <p class="font-bold text-slate-800">₹{{ (item.unitPrice * item.quantity) | number:'1.2-2' }}</p>
              </div>
            }
          </div>
          <div class="mt-4 pt-4 border-t border-slate-100 space-y-1 text-sm">
            <div class="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span>₹{{ order()!.subTotal | number:'1.2-2' }}</span>
            </div>
            <div class="flex justify-between text-slate-500">
              <span>Tax</span>
              <span>₹{{ order()!.taxAmount | number:'1.2-2' }}</span>
            </div>
            <div class="flex justify-between text-slate-500">
              <span>Shipping</span>
              <span>{{ order()!.shippingAmount === 0 ? 'Free' : ('₹' + (order()!.shippingAmount | number:'1.2-2')) }}</span>
            </div>
            <div class="flex justify-between font-bold text-slate-800 text-base pt-1">
              <span>Total</span>
              <span>₹{{ order()!.totalAmount | number:'1.2-2' }}</span>
            </div>
          </div>
        </div>

        <a routerLink="/orders" class="mt-6 text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1 inline-flex">
          ← Back to orders
        </a>
      }
    </div>
  `
})
export class OrderDetailComponent implements OnInit {
  order = signal<Order | null>(null);
  loading = signal(true);

  constructor(private orderService: OrderService, private route: ActivatedRoute) {}

  ngOnInit() {
    const id = +this.route.snapshot.paramMap.get('id')!;
    this.orderService.getById(id).subscribe({
      next: o => { this.order.set(o); this.loading.set(false); },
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
