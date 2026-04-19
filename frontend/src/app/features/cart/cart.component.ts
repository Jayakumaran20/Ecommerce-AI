import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { Cart } from '../../core/models/cart.models';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="max-w-7xl mx-auto px-6 py-12 min-h-screen">
      <h1 class="text-3xl font-black text-slate-800 mb-8 flex items-center gap-3">
        <svg class="w-8 h-8 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
        </svg>
        Shopping Cart
        @if (cartService.itemCount() > 0) {
          <span class="bg-indigo-100 text-indigo-700 text-sm font-semibold px-2.5 py-0.5 rounded-full">{{ cartService.itemCount() }} items</span>
        }
      </h1>

      @if (loading()) {
        <div class="space-y-4">
          @for (i of [1,2,3]; track i) {
            <div class="skeleton h-28 rounded-2xl"></div>
          }
        </div>
      } @else if (!cartService.cart()?.items?.length) {
        <div class="text-center py-24">
          <div class="w-24 h-24 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <svg class="w-12 h-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
          </div>
          <h2 class="text-2xl font-bold text-slate-700 mb-2">Your cart is empty</h2>
          <p class="text-slate-400 mb-6">Add some products to get started</p>
          <a routerLink="/products" class="btn-primary">Start Shopping</a>
        </div>
      } @else {
        <div class="grid lg:grid-cols-3 gap-8">
          <!-- Items -->
          <div class="lg:col-span-2 space-y-4">
            @for (item of cartService.cart()!.items; track item.id) {
              <div class="card p-5 flex gap-4 items-center">
                <div class="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl overflow-hidden flex-shrink-0">
                  @if (item.productImage) {
                    <img [src]="item.productImage" [alt]="item.productName" class="w-full h-full object-cover"/>
                  } @else {
                    <div class="w-full h-full flex items-center justify-center">
                      <svg class="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14"/>
                      </svg>
                    </div>
                  }
                </div>
                <div class="flex-1 min-w-0">
                  <a [routerLink]="['/products', item.productId]" class="font-semibold text-slate-800 hover:text-indigo-600 transition-colors line-clamp-1">{{ item.productName }}</a>
                  <p class="text-indigo-600 font-bold mt-1">₹{{ item.unitPrice | number:'1.2-2' }}</p>
                </div>
                <div class="flex items-center gap-3">
                  <div class="flex items-center border border-slate-200 rounded-xl overflow-hidden">
                    <button (click)="updateQty(item.id, item.quantity - 1)"
                      class="px-2.5 py-2 text-slate-500 hover:bg-slate-50 transition-colors">
                      <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"/></svg>
                    </button>
                    <span class="px-3 py-2 text-sm font-semibold text-slate-700 min-w-[2rem] text-center">{{ item.quantity }}</span>
                    <button (click)="updateQty(item.id, item.quantity + 1)"
                      class="px-2.5 py-2 text-slate-500 hover:bg-slate-50 transition-colors">
                      <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                    </button>
                  </div>
                  <p class="font-bold text-slate-800 w-20 text-right">₹{{ (item.unitPrice * item.quantity) | number:'1.2-2' }}</p>
                  <button (click)="removeItem(item.id)" class="text-slate-300 hover:text-red-500 transition-colors ml-1">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                  </button>
                </div>
              </div>
            }

            <button (click)="clearCart()" class="text-sm text-red-500 hover:text-red-600 font-medium flex items-center gap-1.5 mt-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              Clear cart
            </button>
          </div>

          <!-- Summary -->
          <div class="lg:col-span-1">
            <div class="card p-6 sticky top-24">
              <h3 class="font-bold text-slate-800 text-lg mb-5">Order Summary</h3>
              <div class="space-y-3 text-sm">
                <div class="flex justify-between text-slate-600">
                  <span>Subtotal ({{ cartService.itemCount() }} items)</span>
                  <span>₹{{ cartService.total() | number:'1.2-2' }}</span>
                </div>
                <div class="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span [class]="cartService.total() > 100 ? 'text-emerald-600 font-medium' : ''">
                    {{ cartService.total() > 100 ? 'Free' : '₹9.99' }}
                  </span>
                </div>
                <div class="flex justify-between text-slate-600">
                  <span>Tax (8%)</span>
                  <span>₹{{ (cartService.total() * 0.08) | number:'1.2-2' }}</span>
                </div>
                <div class="border-t border-slate-100 pt-3 flex justify-between font-bold text-slate-800 text-base">
                  <span>Total</span>
                  <span>₹{{ getTotal() | number:'1.2-2' }}</span>
                </div>
              </div>
              @if (cartService.total() <= 100) {
                <div class="mt-3 bg-indigo-50 rounded-xl p-3 text-xs text-indigo-600">
                  Add ₹{{ (100 - cartService.total()) | number:'1.2-2' }} more for free shipping!
                </div>
              }
              <a routerLink="/checkout" class="btn-primary w-full mt-5 text-center block">
                Proceed to Checkout
              </a>
              <a routerLink="/products" class="btn-secondary w-full mt-2 text-center block text-sm">
                Continue Shopping
              </a>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class CartComponent implements OnInit {
  loading = signal(true);

  constructor(public cartService: CartService) {}

  ngOnInit() {
    this.cartService.load().subscribe({ next: () => this.loading.set(false), error: () => this.loading.set(false) });
  }

  updateQty(itemId: number, qty: number) {
    if (qty < 1) { this.removeItem(itemId); return; }
    this.cartService.updateItem(itemId, { quantity: qty }).subscribe();
  }

  removeItem(itemId: number) {
    this.cartService.removeItem(itemId).subscribe();
  }

  clearCart() {
    this.cartService.clear().subscribe();
  }

  getTotal() {
    const sub = this.cartService.total();
    const ship = sub > 100 ? 0 : 9.99;
    const tax = sub * 0.08;
    return sub + ship + tax;
  }
}
