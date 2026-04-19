import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { ProductService } from '../../core/services/product.service';
import { AiService } from '../../core/services/ai.service';
import { Product, Category, CreateProduct } from '../../core/models/product.models';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe],
  template: `
    <div class="p-8 space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-white">Products</h1>
          <p class="text-slate-400 text-sm mt-1">Manage your product catalog</p>
        </div>
        <button (click)="openCreate()" class="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-indigo-500/20">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
          Add Product
        </button>
      </div>

      <!-- Search & Filter Bar -->
      <div class="flex gap-3 flex-wrap">
        <div class="relative flex-1 min-w-48">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/></svg>
          <input [(ngModel)]="searchTerm" (ngModelChange)="searchSubject.next($event)" placeholder="Search products..." class="w-full pl-9 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors">
        </div>
        <select [(ngModel)]="filterCategory" (ngModelChange)="onSearch()" class="bg-slate-900 border border-slate-700 rounded-xl text-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition-colors">
          <option value="">All Categories</option>
          @for (cat of categories(); track cat.id) {
            <option [value]="cat.id">{{ cat.name }}</option>
          }
        </select>
      </div>

      <!-- Products Table -->
      @if (loading()) {
        <div class="flex items-center justify-center h-48"><div class="w-8 h-8 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div></div>
      } @else {
        <div class="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-slate-800 text-left">
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">Product</th>
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">Category</th>
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">Price</th>
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">Stock</th>
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">Rating</th>
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">Status</th>
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800">
              @for (p of products(); track p.id) {
                <tr class="hover:bg-slate-800/40 transition-colors">
                  <td class="px-5 py-4">
                    <div class="flex items-center gap-3">
                      <div class="w-10 h-10 rounded-xl bg-slate-800 flex-shrink-0 overflow-hidden">
                        @if (p.imageUrl) {
                          <img [src]="p.imageUrl" [alt]="p.name" class="w-full h-full object-cover">
                        } @else {
                          <div class="w-full h-full flex items-center justify-center text-slate-600">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                          </div>
                        }
                      </div>
                      <div class="min-w-0">
                        <p class="text-white font-medium truncate max-w-48">{{ p.name }}</p>
                        @if (p.brand) { <p class="text-slate-500 text-xs">{{ p.brand }}</p> }
                      </div>
                    </div>
                  </td>
                  <td class="px-5 py-4 text-slate-400">{{ p.categoryName }}</td>
                  <td class="px-5 py-4">
                    <div>
                      <span class="text-white font-semibold">{{ p.effectivePrice | currency:'INR':'symbol' }}</span>
                      @if (p.discountedPrice) { <span class="text-slate-500 line-through text-xs ml-1">{{ p.price | currency:'INR':'symbol' }}</span> }
                    </div>
                  </td>
                  <td class="px-5 py-4">
                    <span [class]="p.stock < 10 ? 'text-red-400' : p.stock < 30 ? 'text-yellow-400' : 'text-slate-300'" class="font-medium">{{ p.stock }}</span>
                  </td>
                  <td class="px-5 py-4">
                    <div class="flex items-center gap-1">
                      <svg class="w-3.5 h-3.5 text-amber-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                      <span class="text-slate-300 text-xs">{{ p.averageRating.toFixed(1) }}</span>
                    </div>
                  </td>
                  <td class="px-5 py-4">
                    <span [class]="p.isActive ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : 'bg-red-500/15 text-red-400 border-red-500/30'" class="border text-xs font-semibold px-2 py-0.5 rounded-full">{{ p.isActive ? 'Active' : 'Inactive' }}</span>
                  </td>
                  <td class="px-5 py-4">
                    <div class="flex items-center gap-2">
                      <button (click)="openEdit(p)" class="w-8 h-8 bg-slate-800 hover:bg-indigo-600/30 border border-slate-700 hover:border-indigo-500/50 rounded-lg flex items-center justify-center text-slate-400 hover:text-indigo-400 transition-all">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                      </button>
                      <button (click)="deleteProduct(p)" class="w-8 h-8 bg-slate-800 hover:bg-red-600/30 border border-slate-700 hover:border-red-500/50 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-400 transition-all">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              }
              @if (products().length === 0) {
                <tr><td colspan="7" class="px-5 py-12 text-center text-slate-500">No products found</td></tr>
              }
            </tbody>
          </table>
        </div>
        <!-- Pagination -->
        <div class="flex items-center justify-between text-sm text-slate-400">
          <span>Showing {{ products().length }} of {{ totalCount() }} products</span>
          <div class="flex gap-2">
            <button (click)="prevPage()" [disabled]="page() === 1" class="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg disabled:opacity-40 hover:border-slate-600 transition-colors">Previous</button>
            <span class="px-3 py-1.5 text-white">{{ page() }} / {{ totalPages() }}</span>
            <button (click)="nextPage()" [disabled]="page() >= totalPages()" class="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg disabled:opacity-40 hover:border-slate-600 transition-colors">Next</button>
          </div>
        </div>
      }
    </div>

    <!-- Modal -->
    @if (showModal()) {
      <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" (click)="closeModal()">
        <div class="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" (click)="$event.stopPropagation()">
          <div class="px-6 py-5 border-b border-slate-800 flex items-center justify-between">
            <h2 class="text-lg font-bold text-white">{{ editId() ? 'Edit Product' : 'New Product' }}</h2>
            <button (click)="closeModal()" class="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center text-slate-400 hover:text-white transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <div class="p-6 space-y-4">
            <!-- AI Assist Banner -->
            <div class="bg-indigo-500/10 border border-indigo-500/30 rounded-xl p-3 flex items-center gap-3">
              <svg class="w-5 h-5 text-indigo-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg>
              <p class="text-indigo-300 text-sm">Fill in Name and Category first, then use <strong>AI Generate</strong> to auto-fill description.</p>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="col-span-2">
                <label class="block text-slate-400 text-xs font-semibold mb-1.5 uppercase tracking-wider">Product Name *</label>
                <input [(ngModel)]="form.name" placeholder="e.g. Wireless Headphones Pro" class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors">
              </div>
              <div>
                <label class="block text-slate-400 text-xs font-semibold mb-1.5 uppercase tracking-wider">Category *</label>
                <select [(ngModel)]="form.categoryId" class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors">
                  <option [value]="0">Select category</option>
                  @for (cat of categories(); track cat.id) {
                    <option [value]="cat.id">{{ cat.name }}</option>
                  }
                </select>
              </div>
              <div>
                <label class="block text-slate-400 text-xs font-semibold mb-1.5 uppercase tracking-wider">Brand</label>
                <input [(ngModel)]="form.brand" placeholder="e.g. Sony" class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors">
              </div>
              <div>
                <label class="block text-slate-400 text-xs font-semibold mb-1.5 uppercase tracking-wider">Price (₹) *</label>
                <input [(ngModel)]="form.price" type="number" min="0" step="0.01" class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors">
              </div>
              <div>
                <label class="block text-slate-400 text-xs font-semibold mb-1.5 uppercase tracking-wider">Discounted Price (₹)</label>
                <input [(ngModel)]="form.discountedPrice" type="number" min="0" step="0.01" class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors" placeholder="Optional">
              </div>
              <div>
                <label class="block text-slate-400 text-xs font-semibold mb-1.5 uppercase tracking-wider">Stock *</label>
                <input [(ngModel)]="form.stock" type="number" min="0" class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors">
              </div>
              <div>
                <label class="block text-slate-400 text-xs font-semibold mb-1.5 uppercase tracking-wider">SKU</label>
                <input [(ngModel)]="form.sku" placeholder="e.g. SKU-001" class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors">
              </div>
              <div class="col-span-2">
                <label class="block text-slate-400 text-xs font-semibold mb-1.5 uppercase tracking-wider">Image URL</label>
                <input [(ngModel)]="form.imageUrl" placeholder="https://..." class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors">
              </div>
              <div class="col-span-2">
                <div class="flex items-center justify-between mb-1.5">
                  <label class="text-slate-400 text-xs font-semibold uppercase tracking-wider">Description *</label>
                  <button (click)="generateAIDescription()" [disabled]="aiLoading()" class="flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300 disabled:opacity-50 transition-colors">
                    @if (aiLoading()) { <div class="w-3 h-3 border border-indigo-400 border-t-transparent rounded-full animate-spin"></div> }
                    @else { <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg> }
                    AI Generate
                  </button>
                </div>
                <textarea [(ngModel)]="form.description" rows="4" placeholder="Product description..." class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors resize-none"></textarea>
              </div>
              <div class="col-span-2">
                <label class="block text-slate-400 text-xs font-semibold mb-1.5 uppercase tracking-wider">Tags (comma separated)</label>
                <input [(ngModel)]="form.tags" placeholder="e.g. wireless, bluetooth, audio" class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors">
              </div>
              <div class="col-span-2 flex items-center gap-3">
                <button (click)="toggleFeatured()" [class]="form.isFeatured ? 'bg-amber-500 border-amber-500' : 'bg-slate-700 border-slate-600'" class="w-10 h-6 rounded-full border-2 transition-all flex items-center">
                  <div [class]="form.isFeatured ? 'translate-x-4 bg-white' : 'translate-x-0.5 bg-slate-400'" class="w-4 h-4 rounded-full transition-transform"></div>
                </button>
                <span class="text-slate-300 text-sm">Mark as Featured Product</span>
              </div>
            </div>

            @if (error()) { <p class="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">{{ error() }}</p> }
          </div>
          <div class="px-6 py-4 border-t border-slate-800 flex justify-end gap-3">
            <button (click)="closeModal()" class="px-4 py-2 text-slate-400 hover:text-white text-sm transition-colors">Cancel</button>
            <button (click)="save()" [disabled]="saving()" class="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-5 py-2 rounded-xl text-sm font-semibold transition-colors">
              @if (saving()) { <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> }
              {{ editId() ? 'Update' : 'Create' }} Product
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class AdminProductsComponent implements OnInit, OnDestroy {
  loading = signal(true);
  saving = signal(false);
  aiLoading = signal(false);
  showModal = signal(false);
  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  editId = signal<number | null>(null);
  error = signal('');
  page = signal(1);
  totalCount = signal(0);
  totalPages = signal(1);
  searchTerm = '';
  filterCategory = '';

  private searchSubject = new Subject<string>();
  private searchSub!: Subscription;

  form: CreateProduct & { isFeatured?: boolean } = this.emptyForm();

  constructor(private productService: ProductService, private aiService: AiService) {}

  ngOnInit() {
    this.loadCategories();
    this.loadProducts();
    this.searchSub = this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged()
    ).subscribe(() => { this.page.set(1); this.loadProducts(); });
  }

  ngOnDestroy() { this.searchSub?.unsubscribe(); }

  emptyForm(): CreateProduct & { isFeatured?: boolean } {
    return { name: '', description: '', price: 0, stock: 0, categoryId: 0, isFeatured: false, brand: '', sku: '', imageUrl: '', tags: '' };
  }

  loadCategories() {
    this.productService.getCategories().subscribe(cats => this.categories.set(cats));
  }

  loadProducts() {
    this.loading.set(true);
    this.productService.getProducts({
      page: this.page(), pageSize: 15,
      searchTerm: this.searchTerm || undefined,
      categoryId: this.filterCategory ? +this.filterCategory : undefined
    }).subscribe({
      next: (res) => {
        this.products.set(res.products);
        this.totalCount.set(res.totalCount);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onSearch() { this.page.set(1); this.loadProducts(); }
  prevPage() { if (this.page() > 1) { this.page.update(p => p - 1); this.loadProducts(); } }
  nextPage() { if (this.page() < this.totalPages()) { this.page.update(p => p + 1); this.loadProducts(); } }

  openCreate() { this.editId.set(null); this.form = this.emptyForm(); this.error.set(''); this.showModal.set(true); }

  openEdit(p: Product) {
    this.editId.set(p.id);
    this.form = {
      name: p.name, description: p.description, price: p.price,
      discountedPrice: p.discountedPrice, stock: p.stock, categoryId: p.categoryId,
      imageUrl: p.imageUrl, brand: p.brand, sku: p.sku, tags: p.tags, isFeatured: p.isFeatured
    };
    this.error.set('');
    this.showModal.set(true);
  }

  closeModal() { this.showModal.set(false); }
  toggleFeatured() { this.form.isFeatured = !this.form.isFeatured; }

  generateAIDescription() {
    if (!this.form.name) { this.error.set('Enter a product name first.'); return; }
    const catName = this.categories().find(c => c.id === +this.form.categoryId)?.name ?? '';
    this.aiLoading.set(true);
    this.aiService.generateDescription(this.form.name, catName, this.form.description).subscribe({
      next: (res) => { this.form.description = res.description ?? res.generatedDescription ?? ''; this.aiLoading.set(false); },
      error: () => this.aiLoading.set(false)
    });
  }

  save() {
    if (!this.form.name || !this.form.description || !this.form.price || !this.form.categoryId) {
      this.error.set('Please fill in all required fields.');
      return;
    }
    this.saving.set(true);
    this.error.set('');
    const obs = this.editId()
      ? this.productService.update(this.editId()!, this.form)
      : this.productService.create(this.form);

    obs.subscribe({
      next: () => { this.closeModal(); this.loadProducts(); this.saving.set(false); },
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Failed to save product.');
        this.saving.set(false);
      }
    });
  }

  deleteProduct(p: Product) {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    this.productService.delete(p.id).subscribe({
      next: () => this.loadProducts(),
      error: (err) => alert(err?.error?.message ?? 'Failed to delete.')
    });
  }
}
