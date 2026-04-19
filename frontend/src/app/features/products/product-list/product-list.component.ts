import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { AiService } from '../../../core/services/ai.service';
import { Product, Category, ProductQuery } from '../../../core/models/product.models';
import { ProductCardComponent } from '../../../shared/components/product-card/product-card.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ProductCardComponent],
  template: `
    <div class="min-h-screen bg-slate-50">
      <!-- Page Header -->
      <div class="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 py-12">
        <div class="max-w-7xl mx-auto px-6">
          <h1 class="text-4xl font-black text-white mb-2">Products</h1>
          <p class="text-slate-400">{{ totalCount() }} products found</p>
          <!-- AI Search bar -->
          <div class="mt-4 max-w-lg">
            <div class="flex gap-2">
              <div class="relative flex-1">
                <input [(ngModel)]="query.searchTerm" (keyup.enter)="onSearch()"
                  placeholder="Search with AI... (e.g. 'best gaming laptop under $1500')"
                  class="w-full bg-white/10 text-white placeholder-slate-400 border border-white/20 rounded-xl px-4 py-3 pr-10 focus:outline-none focus:border-indigo-400 focus:bg-white/20 transition-all text-sm"/>
                <button (click)="onSearch()" class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                  </svg>
                </button>
              </div>
              <button (click)="toggleSemanticSearch()" [class]="semanticMode() ? 'bg-cyan-500 text-white' : 'bg-white/10 text-slate-300'"
                class="px-4 py-3 rounded-xl text-sm font-medium border border-white/20 hover:bg-white/20 transition-all flex items-center gap-1.5 whitespace-nowrap">
                🤖 AI Search
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-6 py-8">
        <div class="flex gap-8">
          <!-- Sidebar Filters -->
          <aside class="hidden lg:block w-64 flex-shrink-0">
            <div class="card p-5 space-y-6 sticky top-24">
              <h3 class="font-bold text-slate-800 flex items-center gap-2">
                <svg class="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z"/>
                </svg>
                Filters
              </h3>

              <!-- Category -->
              <div>
                <p class="text-sm font-semibold text-slate-700 mb-2">Category</p>
                <div class="space-y-1">
                  <label class="flex items-center gap-2 cursor-pointer group">
                    <input type="radio" name="cat" [value]="null" [(ngModel)]="query.categoryId" (change)="loadProducts()" class="accent-indigo-500"/>
                    <span class="text-sm text-slate-600 group-hover:text-indigo-600 transition-colors">All Categories</span>
                  </label>
                  @for (cat of categories(); track cat.id) {
                    <label class="flex items-center gap-2 cursor-pointer group">
                      <input type="radio" name="cat" [value]="cat.id" [(ngModel)]="query.categoryId" (change)="loadProducts()" class="accent-indigo-500"/>
                      <span class="text-sm text-slate-600 group-hover:text-indigo-600 transition-colors">{{ cat.name }}</span>
                    </label>
                  }
                </div>
              </div>

              <!-- Price Range -->
              <div>
                <p class="text-sm font-semibold text-slate-700 mb-2">Price Range</p>
                <div class="flex gap-2 items-center">
                  <input type="number" [(ngModel)]="query.minPrice" placeholder="Min" (change)="loadProducts()"
                    class="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-indigo-400"/>
                  <span class="text-slate-400 text-xs">–</span>
                  <input type="number" [(ngModel)]="query.maxPrice" placeholder="Max" (change)="loadProducts()"
                    class="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-indigo-400"/>
                </div>
              </div>

              <!-- Featured -->
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" [(ngModel)]="query.featured" (change)="loadProducts()" class="accent-indigo-500 w-4 h-4"/>
                <span class="text-sm text-slate-600">Featured only</span>
              </label>

              <!-- Sort -->
              <div>
                <p class="text-sm font-semibold text-slate-700 mb-2">Sort by</p>
                <select [(ngModel)]="query.sortBy" (change)="loadProducts()"
                  class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-400">
                  <option value="">Default</option>
                  <option value="price">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                  <option value="name">Name A–Z</option>
                </select>
              </div>

              <button (click)="clearFilters()" class="w-full text-sm text-red-500 hover:text-red-600 font-medium py-2 border border-red-200 rounded-xl hover:bg-red-50 transition-colors">
                Clear Filters
              </button>
            </div>
          </aside>

          <!-- Product Grid -->
          <div class="flex-1">
            <!-- Mobile filter bar -->
            <div class="lg:hidden flex gap-2 mb-4 overflow-x-auto pb-1">
              @for (cat of categories(); track cat.id) {
                <button (click)="query.categoryId = cat.id; loadProducts()"
                  [class]="query.categoryId === cat.id ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'"
                  class="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border border-slate-200 transition-colors">
                  {{ cat.name }}
                </button>
              }
            </div>

            <!-- Sort + count bar -->
            <div class="flex items-center justify-between mb-5">
              <p class="text-slate-500 text-sm">
                @if (loading()) { Loading... }
                @else { Showing {{ products().length }} of {{ totalCount() }} }
              </p>
              <select [(ngModel)]="query.sortBy" (change)="loadProducts()"
                class="border border-slate-200 rounded-xl px-3 py-1.5 text-sm text-slate-700 focus:outline-none focus:border-indigo-400 hidden lg:block">
                <option value="">Sort: Default</option>
                <option value="price">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="name">Name A–Z</option>
              </select>
            </div>

            @if (loading()) {
              <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
                @for (i of [1,2,3,4,5,6,7,8]; track i) {
                  <div class="skeleton h-72 rounded-2xl"></div>
                }
              </div>
            } @else if (products().length === 0) {
              <div class="text-center py-24">
                <div class="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <svg class="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/>
                  </svg>
                </div>
                <h3 class="text-xl font-bold text-slate-700 mb-2">No products found</h3>
                <p class="text-slate-400 mb-4">Try adjusting your filters or search terms</p>
                <button (click)="clearFilters()" class="btn-primary text-sm">Clear Filters</button>
              </div>
            } @else {
              <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
                @for (product of products(); track product.id) {
                  <app-product-card [product]="product" (addToCart)="onAddToCart($event)"/>
                }
              </div>

              <!-- Pagination -->
              @if (totalPages() > 1) {
                <div class="flex justify-center gap-2 mt-10">
                  <button (click)="changePage(query.page! - 1)" [disabled]="query.page === 1"
                    class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm">
                    Previous
                  </button>
                  @for (p of pageNumbers(); track p) {
                    <button (click)="changePage(p)"
                      [class]="p === query.page ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600'"
                      class="w-10 h-10 rounded-xl border text-sm font-medium transition-colors">
                      {{ p }}
                    </button>
                  }
                  <button (click)="changePage(query.page! + 1)" [disabled]="query.page === totalPages()"
                    class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm">
                    Next
                  </button>
                </div>
              }
            }
          </div>
        </div>
      </div>
    </div>
  `
})
export class ProductListComponent implements OnInit {
  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(true);
  totalCount = signal(0);
  totalPages = signal(1);
  semanticMode = signal(false);

  query: ProductQuery = { page: 1, pageSize: 16, searchTerm: '' };

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    public auth: AuthService,
    private aiService: AiService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.productService.getCategories().subscribe(c => this.categories.set(c));
    this.route.queryParams.subscribe(params => {
      this.query.searchTerm = params['search'] || '';
      this.query.categoryId = params['categoryId'] ? +params['categoryId'] : undefined;
      if (params['sortBy']) this.query.sortBy = params['sortBy'];
      if (params['sortDescending']) this.query.sortDescending = params['sortDescending'] === 'true';
      this.loadProducts();
    });
  }

  loadProducts() {
    this.loading.set(true);
    const params = this.buildParams();
    if (this.semanticMode() && this.query.searchTerm) {
      this.aiService.semanticSearch(this.query.searchTerm).subscribe({
        next: res => {
          this.products.set(res.products || []);
          this.totalCount.set(res.products?.length || 0);
          this.totalPages.set(1);
          this.loading.set(false);
        },
        error: () => { this.loading.set(false); }
      });
      return;
    }
    this.productService.getProducts(params).subscribe({
      next: res => {
        this.products.set(res.products || []);
        this.totalCount.set(res.totalCount || 0);
        this.totalPages.set(res.totalPages || Math.ceil((res.totalCount || 0) / (this.query.pageSize || 16)));
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  private buildParams(): ProductQuery {
    const p: ProductQuery = { page: this.query.page, pageSize: this.query.pageSize };
    if (this.query.searchTerm) p.searchTerm = this.query.searchTerm;
    if (this.query.categoryId) p.categoryId = this.query.categoryId;
    if (this.query.minPrice) p.minPrice = this.query.minPrice;
    if (this.query.maxPrice) p.maxPrice = this.query.maxPrice;
    if (this.query.featured) p.featured = true;
    if (this.query.sortBy === 'price') { p.sortBy = 'price'; p.sortDescending = false; }
    else if (this.query.sortBy === 'price_desc') { p.sortBy = 'price'; p.sortDescending = true; }
    else if (this.query.sortBy === 'rating') { p.sortBy = 'rating'; p.sortDescending = true; }
    else if (this.query.sortBy === 'name') { p.sortBy = 'name'; p.sortDescending = false; }
    return p;
  }

  onSearch() { this.query.page = 1; this.loadProducts(); }

  toggleSemanticSearch() {
    this.semanticMode.update(v => !v);
    if (this.query.searchTerm) this.loadProducts();
  }

  clearFilters() {
    this.query = { page: 1, pageSize: 16, searchTerm: '' };
    this.semanticMode.set(false);
    this.loadProducts();
  }

  changePage(p: number) {
    if (p < 1 || p > this.totalPages()) return;
    this.query.page = p;
    this.loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  pageNumbers() {
    const total = this.totalPages();
    const current = this.query.page || 1;
    const pages: number[] = [];
    for (let i = Math.max(1, current - 2); i <= Math.min(total, current + 2); i++) pages.push(i);
    return pages;
  }

  onAddToCart(product: Product) {
    if (!this.auth.isLoggedIn()) { this.router.navigate(['/auth/login']); return; }
    this.cartService.addItem({ productId: product.id, quantity: 1 }).subscribe();
  }
}
