import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="max-w-5xl mx-auto px-6 py-12 min-h-screen">
      <h1 class="text-3xl font-black text-slate-800 mb-8">Checkout</h1>

      @if (success()) {
        <div class="text-center py-16">
          <div class="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg class="w-12 h-12 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <h2 class="text-3xl font-black text-slate-800 mb-2">Order Placed!</h2>
          <p class="text-slate-500 mb-6">Your order #{{ orderId() }} has been confirmed.</p>
          <div class="flex justify-center gap-3">
            <a routerLink="/orders" class="btn-primary">View My Orders</a>
            <a routerLink="/products" class="btn-secondary">Continue Shopping</a>
          </div>
        </div>
      } @else {
        <div class="grid lg:grid-cols-5 gap-8">
          <!-- Form -->
          <div class="lg:col-span-3 space-y-6">
            <!-- Shipping -->
            <div class="card p-6">
              <h2 class="font-bold text-slate-800 text-lg mb-5 flex items-center gap-2">
                <svg class="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                </svg>
                Shipping Address
              </h2>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1.5">First Name</label>
                  <input [(ngModel)]="form.firstName" class="input-field text-sm" placeholder="John"/>
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1.5">Last Name</label>
                  <input [(ngModel)]="form.lastName" class="input-field text-sm" placeholder="Doe"/>
                </div>
                <div class="col-span-2">
                  <label class="block text-sm font-medium text-slate-700 mb-1.5">Address Line</label>
                  <input [(ngModel)]="form.addressLine" class="input-field text-sm" placeholder="123 Main Street"/>
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1.5">City</label>
                  <input [(ngModel)]="form.city" class="input-field text-sm" placeholder="New York"/>
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1.5">State</label>
                  <input [(ngModel)]="form.state" class="input-field text-sm" placeholder="NY"/>
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1.5">ZIP Code</label>
                  <input [(ngModel)]="form.zipCode" class="input-field text-sm" placeholder="10001"/>
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1.5">Country</label>
                  <input [(ngModel)]="form.country" class="input-field text-sm" placeholder="United States"/>
                </div>
                <div class="col-span-2">
                  <label class="block text-sm font-medium text-slate-700 mb-1.5">Phone</label>
                  <input [(ngModel)]="form.phone" class="input-field text-sm" placeholder="+1 234 567 8900" type="tel"/>
                </div>
              </div>
            </div>

            <!-- Payment (demo) -->
            <div class="card p-6">
              <h2 class="font-bold text-slate-800 text-lg mb-5 flex items-center gap-2">
                <svg class="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/>
                </svg>
                Payment
              </h2>
              <div class="bg-indigo-50 rounded-2xl p-4 text-sm text-indigo-700 flex items-center gap-2">
                <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                This is a demo app. No real payment is processed. Order will be placed directly.
              </div>
              <div class="grid grid-cols-2 gap-4 mt-4">
                <div class="col-span-2">
                  <label class="block text-sm font-medium text-slate-700 mb-1.5">Card Number</label>
                  <input value="4242 4242 4242 4242" readonly class="input-field text-sm bg-slate-50 cursor-not-allowed"/>
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1.5">Expiry</label>
                  <input value="12/28" readonly class="input-field text-sm bg-slate-50 cursor-not-allowed"/>
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1.5">CVV</label>
                  <input value="123" readonly class="input-field text-sm bg-slate-50 cursor-not-allowed"/>
                </div>
              </div>
            </div>
          </div>

          <!-- Summary -->
          <div class="lg:col-span-2">
            <div class="card p-6 sticky top-24">
              <h3 class="font-bold text-slate-800 mb-4">Order Summary</h3>
              <div class="space-y-2 mb-4 max-h-48 overflow-y-auto">
                @for (item of cartService.cart()?.items; track item.id) {
                  <div class="flex justify-between items-center text-sm">
                    <span class="text-slate-600 truncate pr-2">{{ item.productName }} x{{ item.quantity }}</span>
                    <span class="text-slate-800 font-medium flex-shrink-0">₹{{ (item.unitPrice * item.quantity) | number:'1.2-2' }}</span>
                  </div>
                }
              </div>
              <div class="border-t border-slate-100 pt-3 space-y-2 text-sm">
                <div class="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>₹{{ cartService.total() | number:'1.2-2' }}</span>
                </div>
                <div class="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span [class]="cartService.total() > 100 ? 'text-emerald-600' : ''">{{ cartService.total() > 100 ? 'Free' : '₹9.99' }}</span>
                </div>
                <div class="flex justify-between text-slate-600">
                  <span>Tax (8%)</span>
                  <span>₹{{ (cartService.total() * 0.08) | number:'1.2-2' }}</span>
                </div>
                <div class="border-t border-slate-100 pt-2 flex justify-between font-bold text-slate-800">
                  <span>Total</span>
                  <span>₹{{ getTotal() | number:'1.2-2' }}</span>
                </div>
              </div>

              @if (error()) {
                <div class="mt-3 bg-red-50 border border-red-200 text-red-600 rounded-xl px-3 py-2 text-xs">{{ error() }}</div>
              }

              <button (click)="placeOrder()" [disabled]="loading()"
                class="btn-primary w-full mt-4 flex items-center justify-center gap-2">
                @if (loading()) {
                  <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Placing Order...
                } @else {
                  Place Order
                }
              </button>
              <a routerLink="/cart" class="text-sm text-slate-500 hover:text-indigo-600 transition-colors block text-center mt-3">
                ← Back to cart
              </a>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class CheckoutComponent {
  form = {
    firstName: '', lastName: '', addressLine: '', city: '',
    state: '', zipCode: '', country: 'United States', phone: ''
  };
  loading = signal(false);
  success = signal(false);
  error = signal('');
  orderId = signal(0);

  constructor(public cartService: CartService, private orderService: OrderService, private router: Router) {}

  getTotal() {
    const sub = this.cartService.total();
    return sub + (sub > 100 ? 0 : 9.99) + sub * 0.08;
  }

  placeOrder() {
    const f = this.form;
    if (!f.firstName || !f.addressLine || !f.city || !f.zipCode) {
      this.error.set('Please fill in all required shipping fields.');
      return;
    }
    this.loading.set(true);
    this.error.set('');
    const shippingAddress = `${f.firstName} ${f.lastName}, ${f.addressLine}`;
    this.orderService.create({
      shippingAddress,
      shippingCity: f.city,
      shippingCountry: f.country,
      shippingPostalCode: f.zipCode,
      notes: ''
    }).subscribe({
      next: order => {
        this.orderId.set(order.id);
        this.cartService.reset();
        this.success.set(true);
        this.loading.set(false);
      },
      error: err => {
        this.error.set(err.error?.message || 'Failed to place order. Please try again.');
        this.loading.set(false);
      }
    });
  }
}
