import { ChangeDetectionStrategy, Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Product } from '../../../core/models/product.models';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card hover-lift cursor-pointer group" [routerLink]="['/products', product.id]">
      <!-- Image -->
      <div class="relative overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 h-52">
        @if (product.imageUrl) {
          <img [src]="product.imageUrl" [alt]="product.name"
               class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
        } @else {
          <div class="w-full h-full flex items-center justify-center">
            <svg class="w-16 h-16 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
            </svg>
          </div>
        }
        <!-- Badges -->
        <div class="absolute top-3 left-3 flex flex-col gap-1">
          @if (product.isFeatured) {
            <span class="bg-amber-400 text-amber-900 text-xs font-bold px-2 py-0.5 rounded-full">Featured</span>
          }
          @if (product.discountedPrice) {
            <span class="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              -{{ getDiscount() }}%
            </span>
          }
        </div>
        <!-- Quick add button -->
        <div class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <button (click)="$event.stopPropagation(); onAddToCart()"
            class="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2 rounded-xl transition-colors">
            + Add to Cart
          </button>
        </div>
      </div>
      <!-- Info -->
      <div class="p-4">
        <p class="text-xs text-indigo-500 font-semibold uppercase tracking-wide mb-1">{{ product.categoryName }}</p>
        <h3 class="font-semibold text-slate-800 text-sm mb-1 line-clamp-2 group-hover:text-indigo-600 transition-colors">{{ product.name }}</h3>
        <!-- Rating -->
        <div class="flex items-center gap-1 mb-3">
          <div class="flex">
            @for (star of [1,2,3,4,5]; track star) {
              <svg class="w-3.5 h-3.5" [class]="star <= product.averageRating ? 'text-amber-400' : 'text-slate-200'" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
              </svg>
            }
          </div>
          <span class="text-xs text-slate-500">({{ product.totalReviews }})</span>
        </div>
        <!-- Price -->
        <div class="flex items-center justify-between">
          <div>
            @if (product.discountedPrice) {
              <span class="text-indigo-600 font-bold">₹{{ product.discountedPrice | number:'1.2-2' }}</span>
              <span class="text-slate-400 text-xs line-through ml-2">₹{{ product.price | number:'1.2-2' }}</span>
            } @else {
              <span class="text-indigo-600 font-bold">₹{{ product.price | number:'1.2-2' }}</span>
            }
          </div>
          <span class="text-xs {{ product.stock > 10 ? 'text-emerald-500' : product.stock > 0 ? 'text-amber-500' : 'text-red-500' }} font-medium">
            {{ product.stock > 10 ? 'In Stock' : product.stock > 0 ? product.stock + ' left' : 'Out of Stock' }}
          </span>
        </div>
      </div>
    </div>
  `
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;
  @Output() addToCart = new EventEmitter<Product>();

  getDiscount() {
    if (!this.product.discountedPrice) return 0;
    return Math.round((1 - this.product.discountedPrice / this.product.price) * 100);
  }
  onAddToCart() { this.addToCart.emit(this.product); }
}
