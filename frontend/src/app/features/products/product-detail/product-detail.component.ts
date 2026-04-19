import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { Product, Review } from '../../../core/models/product.models';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    @if (loading()) {
      <div class="max-w-7xl mx-auto px-6 py-12">
        <div class="grid md:grid-cols-2 gap-12">
          <div class="skeleton h-96 rounded-3xl"></div>
          <div class="space-y-4">
            <div class="skeleton h-8 rounded-xl w-3/4"></div>
            <div class="skeleton h-6 rounded-xl w-1/2"></div>
            <div class="skeleton h-32 rounded-xl"></div>
            <div class="skeleton h-12 rounded-xl"></div>
          </div>
        </div>
      </div>
    } @else if (product()) {
      <div class="max-w-7xl mx-auto px-6 py-12">
        <!-- Breadcrumb -->
        <nav class="text-sm text-slate-500 mb-8 flex items-center gap-2">
          <a routerLink="/" class="hover:text-indigo-600 transition-colors">Home</a>
          <span>/</span>
          <a routerLink="/products" class="hover:text-indigo-600 transition-colors">Products</a>
          <span>/</span>
          <span class="text-slate-700">{{ product()!.name }}</span>
        </nav>

        <div class="grid md:grid-cols-2 gap-12 mb-16">
          <!-- Image -->
          <div class="relative">
            <div class="aspect-square bg-gradient-to-br from-slate-100 to-slate-200 rounded-3xl overflow-hidden border border-slate-100">
              @if (product()!.imageUrl) {
                <img [src]="product()!.imageUrl" [alt]="product()!.name" class="w-full h-full object-cover"/>
              } @else {
                <div class="w-full h-full flex items-center justify-center">
                  <svg class="w-32 h-32 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                  </svg>
                </div>
              }
            </div>
            @if (product()!.isFeatured) {
              <div class="absolute top-4 left-4 bg-amber-400 text-amber-900 text-xs font-bold px-3 py-1 rounded-full">Featured</div>
            }
            @if (product()!.discountedPrice) {
              <div class="absolute top-4 right-4 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">-{{ getDiscount() }}%</div>
            }
          </div>

          <!-- Info -->
          <div class="flex flex-col">
            <p class="text-sm font-semibold text-indigo-500 uppercase tracking-wider mb-2">{{ product()!.categoryName }}</p>
            <h1 class="text-3xl font-black text-slate-800 mb-4">{{ product()!.name }}</h1>

            <!-- Rating -->
            <div class="flex items-center gap-3 mb-4">
              <div class="flex">
                @for (star of [1,2,3,4,5]; track star) {
                  <svg class="w-5 h-5" [class]="star <= product()!.averageRating ? 'text-amber-400' : 'text-slate-200'" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                  </svg>
                }
              </div>
              <span class="text-slate-500 text-sm">{{ product()!.averageRating | number:'1.1-1' }} ({{ product()!.totalReviews }} reviews)</span>
            </div>

            <!-- Price -->
            <div class="mb-6">
              @if (product()!.discountedPrice) {
                <div class="flex items-baseline gap-3">
                  <span class="text-4xl font-black text-indigo-600">₹{{ product()!.discountedPrice | number:'1.2-2' }}</span>
                  <span class="text-xl text-slate-400 line-through">₹{{ product()!.price | number:'1.2-2' }}</span>
                </div>
              } @else {
                <span class="text-4xl font-black text-indigo-600">₹{{ product()!.price | number:'1.2-2' }}</span>
              }
            </div>

            <!-- Description -->
            <div class="bg-slate-50 rounded-2xl p-5 mb-6 flex-1">
              <p class="text-slate-600 text-sm leading-relaxed">{{ product()!.description }}</p>
              @if (product()!.aiGeneratedDescription) {
                <div class="mt-3 pt-3 border-t border-slate-200">
                  <p class="text-xs font-semibold text-indigo-500 mb-1 flex items-center gap-1">🤖 AI Summary</p>
                  <p class="text-slate-500 text-xs leading-relaxed">{{ product()!.aiGeneratedDescription }}</p>
                </div>
              }
            </div>

            <!-- Stock -->
            <div class="flex items-center gap-2 mb-6">
              <div [class]="product()!.stock > 10 ? 'bg-emerald-100 text-emerald-700' : product()!.stock > 0 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'"
                class="px-3 py-1 rounded-full text-xs font-semibold">
                {{ product()!.stock > 10 ? 'In Stock' : product()!.stock > 0 ? product()!.stock + ' left' : 'Out of Stock' }}
              </div>
              <span class="text-slate-400 text-sm">SKU: {{ product()!.sku }}</span>
            </div>

            <!-- Quantity + Add to Cart -->
            <div class="flex gap-3">
              <div class="flex items-center border border-slate-200 rounded-xl overflow-hidden">
                <button (click)="qty > 1 && (qty = qty - 1)" class="px-3 py-3 text-slate-500 hover:bg-slate-50 transition-colors">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"/></svg>
                </button>
                <span class="px-4 py-3 font-semibold text-slate-700 min-w-[3rem] text-center">{{ qty }}</span>
                <button (click)="qty < product()!.stock && (qty = qty + 1)" class="px-3 py-3 text-slate-500 hover:bg-slate-50 transition-colors">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                </button>
              </div>
              <button (click)="addToCart()"
                [disabled]="product()!.stock === 0 || addedToCart()"
                class="flex-1 btn-primary flex items-center justify-center gap-2 disabled:opacity-50">
                @if (addedToCart()) {
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                  Added to Cart!
                } @else {
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
                  Add to Cart
                }
              </button>
            </div>
          </div>
        </div>

        <!-- Reviews -->
        <div class="border-t border-slate-100 pt-12">
          <h2 class="text-2xl font-bold text-slate-800 mb-8">Customer Reviews</h2>
          <div class="grid lg:grid-cols-3 gap-8">
            <!-- Write review -->
            <div class="lg:col-span-1">
              @if (auth.isLoggedIn()) {
                <div class="card p-6">
                  <h3 class="font-bold text-slate-700 mb-4">Write a Review</h3>
                  <div class="flex gap-1 mb-3">
                    @for (star of [1,2,3,4,5]; track star) {
                      <button (click)="reviewForm.rating = star"
                        [class]="star <= reviewForm.rating ? 'text-amber-400' : 'text-slate-200'"
                        class="transition-colors">
                        <svg class="w-7 h-7" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                        </svg>
                      </button>
                    }
                  </div>
                  <textarea [(ngModel)]="reviewForm.comment" placeholder="Share your experience..." rows="3"
                    class="input-field mb-3 text-sm resize-none"></textarea>
                  <button (click)="submitReview()" [disabled]="submittingReview()"
                    class="btn-primary w-full text-sm">
                    {{ submittingReview() ? 'Submitting...' : 'Submit Review' }}
                  </button>
                </div>
              } @else {
                <div class="card p-6 text-center">
                  <p class="text-slate-500 text-sm mb-3">Login to write a review</p>
                  <a routerLink="/auth/login" class="btn-primary text-sm">Login</a>
                </div>
              }
            </div>

            <!-- Reviews list -->
            <div class="lg:col-span-2 space-y-4">
              @if (loadingReviews()) {
                @for (i of [1,2,3]; track i) {
                  <div class="skeleton h-24 rounded-2xl"></div>
                }
              } @else if (reviews().length === 0) {
                <div class="text-center py-12 text-slate-400">
                  <p>No reviews yet. Be the first to review!</p>
                </div>
              } @else {
                @for (r of reviews(); track r.id) {
                  <div class="card p-5">
                    <div class="flex items-start justify-between mb-2">
                      <div>
                        <p class="font-semibold text-slate-700">{{ r.userName }}</p>
                        <div class="flex items-center gap-1 mt-0.5">
                          @for (star of [1,2,3,4,5]; track star) {
                            <svg class="w-3.5 h-3.5" [class]="star <= r.rating ? 'text-amber-400' : 'text-slate-200'" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                            </svg>
                          }
                        </div>
                      </div>
                      <div class="flex items-center gap-2">
                        @if (r.sentimentLabel) {
                          <span [class]="r.sentimentLabel === 'Positive' ? 'bg-emerald-100 text-emerald-700' : r.sentimentLabel === 'Negative' ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-600'"
                            class="text-xs px-2 py-0.5 rounded-full font-medium">{{ r.sentimentLabel }}</span>
                        }
                        <span class="text-xs text-slate-400">{{ r.createdAt | date:'mediumDate' }}</span>
                      </div>
                    </div>
                    <p class="text-slate-500 text-sm">{{ r.comment }}</p>
                  </div>
                }
              }
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class ProductDetailComponent implements OnInit {
  product = signal<Product | null>(null);
  reviews = signal<Review[]>([]);
  loading = signal(true);
  loadingReviews = signal(true);
  addedToCart = signal(false);
  submittingReview = signal(false);
  qty = 1;

  reviewForm = { rating: 5, comment: '' };

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    public auth: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = +params.get('id')!;
      this.productService.getById(id).subscribe({
        next: p => { this.product.set(p); this.loading.set(false); },
        error: () => this.loading.set(false)
      });
      this.productService.getReviews(id).subscribe({
        next: r => { this.reviews.set(r); this.loadingReviews.set(false); },
        error: () => this.loadingReviews.set(false)
      });
    });
  }

  getDiscount() {
    const p = this.product()!;
    if (!p.discountedPrice) return 0;
    return Math.round((1 - p.discountedPrice / p.price) * 100);
  }

  addToCart() {
    if (!this.auth.isLoggedIn()) { this.router.navigate(['/auth/login']); return; }
    this.cartService.addItem({ productId: this.product()!.id, quantity: this.qty }).subscribe({
      next: () => {
        this.addedToCart.set(true);
        setTimeout(() => this.addedToCart.set(false), 2000);
      }
    });
  }

  submitReview() {
    if (!this.reviewForm.comment) return;
    this.submittingReview.set(true);
    this.productService.createReview({ productId: this.product()!.id, rating: this.reviewForm.rating, comment: this.reviewForm.comment }).subscribe({
      next: r => {
        this.reviews.update(list => [r, ...list]);
        this.reviewForm = { rating: 5, comment: '' };
        this.submittingReview.set(false);
      },
      error: () => this.submittingReview.set(false)
    });
  }
}
