import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { Review, Category } from '../../core/models/product.models';

@Component({
  selector: 'app-admin-reviews',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  template: `
    <div class="p-8 space-y-6">
      <div>
        <h1 class="text-2xl font-bold text-white">Reviews</h1>
        <p class="text-slate-400 text-sm mt-1">Moderate product reviews and sentiment analysis</p>
      </div>

      <!-- Category & Product Selector -->
      <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <p class="text-slate-300 text-sm font-semibold">Select a product to view its reviews</p>
        <div class="flex gap-3 flex-wrap">
          <select [(ngModel)]="selectedCategoryId" (ngModelChange)="onCategoryChange()" class="bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-slate-300 text-sm focus:outline-none focus:border-cyan-500 transition-colors min-w-40">
            <option value="">All Categories</option>
            @for (cat of categories(); track cat.id) {
              <option [value]="cat.id">{{ cat.name }}</option>
            }
          </select>
          <div class="relative flex-1 min-w-48">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/></svg>
            <input [(ngModel)]="productSearch" (ngModelChange)="filterProducts()" placeholder="Search products..." class="w-full pl-9 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-500 transition-colors">
          </div>
        </div>
        @if (filteredProducts().length > 0) {
          <div class="flex flex-wrap gap-2">
            @for (p of filteredProducts().slice(0, 12); track p.id) {
              <button (click)="selectProduct(p.id, p.name)" [class]="selectedProductId() === p.id ? 'bg-cyan-600 text-white border-cyan-500' : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-600'" class="border px-3 py-1.5 rounded-xl text-xs font-medium transition-all">{{ p.name }}</button>
            }
          </div>
        }
      </div>

      <!-- Reviews List -->
      @if (selectedProductId()) {
        <div class="flex items-center justify-between">
          <h2 class="text-white font-semibold">Reviews for "{{ selectedProductName() }}"</h2>
          <span class="text-slate-400 text-sm">{{ reviews().length }} review(s)</span>
        </div>

        @if (reviewLoading()) {
          <div class="flex items-center justify-center h-32"><div class="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div></div>
        } @else if (reviews().length === 0) {
          <div class="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500">No reviews yet for this product.</div>
        } @else {
          <div class="space-y-3">
            @for (review of reviews(); track review.id) {
              <div class="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-colors">
                <div class="flex items-start justify-between gap-4">
                  <div class="flex items-start gap-3 flex-1 min-w-0">
                    <div class="w-9 h-9 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {{ review.userName[0] }}
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center gap-2 flex-wrap">
                        <p class="text-white font-medium text-sm">{{ review.userName }}</p>
                        @if (review.isVerifiedPurchase) {
                          <span class="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-semibold px-1.5 py-0.5 rounded-full">Verified</span>
                        }
                        <span class="text-slate-500 text-xs">{{ review.createdAt | date:'MMM d, y' }}</span>
                      </div>
                      <!-- Stars -->
                      <div class="flex items-center gap-0.5 my-1.5">
                        @for (i of [1,2,3,4,5]; track i) {
                          <svg [class]="i <= review.rating ? 'text-amber-400' : 'text-slate-700'" class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                        }
                      </div>
                      <p class="text-slate-300 text-sm">{{ review.comment }}</p>
                      @if (review.sentimentLabel) {
                        <div class="flex items-center gap-2 mt-2">
                          <span class="text-slate-500 text-xs">AI Sentiment:</span>
                          <span [class]="getSentimentClass(review.sentimentLabel)" class="text-xs font-semibold px-2 py-0.5 rounded-full border">{{ review.sentimentLabel }}</span>
                          @if (review.sentimentScore !== null && review.sentimentScore !== undefined) {
                            <span class="text-slate-500 text-xs">{{ (review.sentimentScore * 100).toFixed(0) }}%</span>
                          }
                        </div>
                      }
                    </div>
                  </div>
                  <button (click)="deleteReview(review)" class="w-8 h-8 bg-slate-800 hover:bg-red-600/30 border border-slate-700 hover:border-red-500/50 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-400 transition-all flex-shrink-0">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                  </button>
                </div>
              </div>
            }
          </div>
        }
      } @else {
        <div class="bg-slate-900 border border-slate-800 border-dashed rounded-2xl p-16 text-center">
          <svg class="w-12 h-12 text-slate-700 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/></svg>
          <p class="text-slate-500 text-sm">Select a product above to view its reviews</p>
        </div>
      }
    </div>
  `
})
export class AdminReviewsComponent implements OnInit {
  categories = signal<Category[]>([]);
  allProducts = signal<{ id: number; name: string; categoryId: number }[]>([]);
  filteredProducts = signal<{ id: number; name: string; categoryId: number }[]>([]);
  reviews = signal<Review[]>([]);
  selectedProductId = signal<number | null>(null);
  selectedProductName = signal('');
  reviewLoading = signal(false);
  selectedCategoryId = '';
  productSearch = '';

  constructor(private productService: ProductService) {}

  ngOnInit() {
    this.productService.getCategories().subscribe(cats => this.categories.set(cats));
    this.productService.getProducts({ pageSize: 200 }).subscribe(res => {
      const list = res.products.map(p => ({ id: p.id, name: p.name, categoryId: p.categoryId }));
      this.allProducts.set(list);
      this.filteredProducts.set(list);
    });
  }

  onCategoryChange() { this.filterProducts(); }

  filterProducts() {
    let result = this.allProducts();
    if (this.selectedCategoryId) result = result.filter(p => p.categoryId === +this.selectedCategoryId);
    if (this.productSearch) {
      const q = this.productSearch.toLowerCase();
      result = result.filter(p => p.name.toLowerCase().includes(q));
    }
    this.filteredProducts.set(result);
  }

  selectProduct(id: number, name: string) {
    this.selectedProductId.set(id);
    this.selectedProductName.set(name);
    this.reviewLoading.set(true);
    this.productService.getReviews(id).subscribe({
      next: (reviews) => { this.reviews.set(reviews); this.reviewLoading.set(false); },
      error: () => this.reviewLoading.set(false)
    });
  }

  deleteReview(review: Review) {
    if (!confirm(`Delete review by "${review.userName}"?`)) return;
    this.productService.deleteReview(review.id).subscribe({
      next: () => this.reviews.update(r => r.filter(x => x.id !== review.id))
    });
  }

  getSentimentClass(label: string) {
    const map: Record<string, string> = {
      'positive': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      'negative': 'bg-red-500/20 text-red-400 border-red-500/30',
      'neutral': 'bg-slate-500/20 text-slate-400 border-slate-500/30',
      'mixed': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    };
    return map[label?.toLowerCase()] ?? 'bg-slate-700 text-slate-300 border-slate-600';
  }
}
