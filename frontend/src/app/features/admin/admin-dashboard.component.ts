import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { OrderService } from '../../core/services/order.service';
import { ProductService } from '../../core/services/product.service';
import { Order } from '../../core/models/order.models';
import { Product, Category, CreateProduct } from '../../core/models/product.models';
import { environment } from '../../../environments/environment';

interface DashboardStats {
  totalUsers: number; totalProducts: number; totalOrders: number;
  totalRevenue: number; pendingOrders: number; activeUsers: number;
}
interface AdminUser {
  id: number; firstName: string; lastName: string;
  email: string; role: string; isActive: boolean; createdAt: string;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-slate-50">
      <!-- Header -->
      <div class="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 py-10">
        <div class="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div>
            <h1 class="text-3xl font-black text-white"><span class="text-amber-400">Admin</span> Dashboard</h1>
            <p class="text-slate-400 mt-1">Manage your EcommerceAI platform</p>
          </div>
          <a routerLink="/products" class="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">View Store</a>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-6 py-8">
        <!-- Stats -->
        @if (loadingStats()) {
          <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            @for (i of [1,2,3,4,5,6]; track i) { <div class="skeleton h-24 rounded-2xl"></div> }
          </div>
        } @else if (stats()) {
          <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            <div class="card p-5 text-center"><p class="text-3xl font-black text-indigo-600">{{ stats()!.totalUsers }}</p><p class="text-slate-500 text-xs mt-1">Total Users</p></div>
            <div class="card p-5 text-center"><p class="text-3xl font-black text-cyan-600">{{ stats()!.totalProducts }}</p><p class="text-slate-500 text-xs mt-1">Products</p></div>
            <div class="card p-5 text-center"><p class="text-3xl font-black text-emerald-600">{{ stats()!.totalOrders }}</p><p class="text-slate-500 text-xs mt-1">Total Orders</p></div>
            <div class="card p-5 text-center"><p class="text-xl font-black text-slate-800">₹{{ stats()!.totalRevenue | number:'1.0-0' }}</p><p class="text-slate-500 text-xs mt-1">Revenue</p></div>
            <div class="card p-5 text-center"><p class="text-3xl font-black text-amber-500">{{ stats()!.pendingOrders }}</p><p class="text-slate-500 text-xs mt-1">Pending</p></div>
            <div class="card p-5 text-center"><p class="text-3xl font-black text-green-600">{{ stats()!.activeUsers }}</p><p class="text-slate-500 text-xs mt-1">Active Users</p></div>
          </div>
        }

        <!-- Tabs -->
        <div class="flex gap-2 mb-6 border-b border-slate-200">
          @for (tab of tabs; track tab.id) {
            <button (click)="activeTab.set(tab.id)"
              [class]="activeTab() === tab.id ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'"
              class="px-4 py-2.5 text-sm font-semibold transition-colors -mb-px">
              {{ tab.label }}
            </button>
          }
        </div>

        <!-- Orders Tab -->
        @if (activeTab() === 'orders') {
          <div class="card overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-sm">
                <thead class="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Order</th>
                    <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer</th>
                    <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                    <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Total</th>
                    <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                    <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Update</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-50">
                  @if (loadingOrders()) {
                    @for (i of [1,2,3,4,5]; track i) {
                      <tr><td colspan="6" class="px-5 py-3"><div class="skeleton h-5 rounded-lg"></div></td></tr>
                    }
                  }
                  @for (order of orders(); track order.id) {
                    <tr class="hover:bg-slate-50 transition-colors">
                      <td class="px-5 py-3.5 font-semibold text-slate-700">#{{ order.id }}</td>
                      <td class="px-5 py-3.5 text-slate-600">{{ order.userName }}</td>
                      <td class="px-5 py-3.5 text-slate-500">{{ order.createdAt | date:'shortDate' }}</td>
                      <td class="px-5 py-3.5 font-bold text-indigo-600">₹{{ order.totalAmount | number:'1.2-2' }}</td>
                      <td class="px-5 py-3.5"><span [class]="getStatusClass(order.status)" class="text-xs font-semibold px-2.5 py-1 rounded-full">{{ order.status }}</span></td>
                      <td class="px-5 py-3.5">
                        <select [value]="order.status" (change)="updateOrderStatus(order.id, $any($event.target).value)"
                          class="border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-700 focus:outline-none focus:border-indigo-400">
                          <option>Pending</option><option>Processing</option><option>Shipped</option><option>Delivered</option><option>Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- Users Tab -->
        @if (activeTab() === 'users') {
          <div class="card overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-sm">
                <thead class="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">User</th>
                    <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</th>
                    <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</th>
                    <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                    <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Joined</th>
                    <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-50">
                  @if (loadingUsers()) {
                    @for (i of [1,2,3]; track i) {
                      <tr><td colspan="6" class="px-5 py-3"><div class="skeleton h-5 rounded-lg"></div></td></tr>
                    }
                  }
                  @for (user of users(); track user.id) {
                    <tr class="hover:bg-slate-50 transition-colors">
                      <td class="px-5 py-3.5">
                        <div class="flex items-center gap-2">
                          <div class="w-8 h-8 bg-gradient-to-br from-indigo-400 to-cyan-400 rounded-full flex items-center justify-center text-white text-xs font-bold">
                            {{ user.firstName?.[0] }}{{ user.lastName?.[0] }}
                          </div>
                          <span class="font-medium text-slate-700">{{ user.firstName }} {{ user.lastName }}</span>
                        </div>
                      </td>
                      <td class="px-5 py-3.5 text-slate-500">{{ user.email }}</td>
                      <td class="px-5 py-3.5"><span [class]="user.role === 'Admin' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'" class="text-xs font-semibold px-2.5 py-1 rounded-full">{{ user.role }}</span></td>
                      <td class="px-5 py-3.5"><span [class]="user.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'" class="text-xs font-semibold px-2.5 py-1 rounded-full">{{ user.isActive ? 'Active' : 'Inactive' }}</span></td>
                      <td class="px-5 py-3.5 text-slate-500">{{ user.createdAt | date:'shortDate' }}</td>
                      <td class="px-5 py-3.5">
                        <button (click)="toggleUserStatus(user.id)"
                          [class]="user.isActive ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'"
                          class="px-2.5 py-1 rounded-lg text-xs font-medium transition-colors">
                          {{ user.isActive ? 'Disable' : 'Enable' }}
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- Products Tab -->
        @if (activeTab() === 'products') {
          <div class="flex items-center justify-between mb-5">
            <p class="text-slate-500 text-sm">{{ products().length }} products total</p>
            <button (click)="openProductModal()" class="btn-primary text-sm flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
              Add Product
            </button>
          </div>

          <div class="card overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-sm">
                <thead class="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Product</th>
                    <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
                    <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Price</th>
                    <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Stock</th>
                    <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                    <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-50">
                  @if (loadingProducts()) {
                    @for (i of [1,2,3,4,5]; track i) {
                      <tr><td colspan="6" class="px-5 py-3"><div class="skeleton h-5 rounded-lg"></div></td></tr>
                    }
                  }
                  @for (p of products(); track p.id) {
                    <tr class="hover:bg-slate-50 transition-colors">
                      <td class="px-5 py-3.5">
                        <div class="flex items-center gap-3">
                          <div class="w-10 h-10 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0">
                            @if (p.imageUrl) {
                              <img [src]="p.imageUrl" [alt]="p.name" class="w-full h-full object-cover"/>
                            } @else {
                              <div class="w-full h-full flex items-center justify-center text-slate-300">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14"/></svg>
                              </div>
                            }
                          </div>
                          <div>
                            <p class="font-semibold text-slate-700 line-clamp-1">{{ p.name }}</p>
                            <p class="text-xs text-slate-400">{{ p.sku }}</p>
                          </div>
                        </div>
                      </td>
                      <td class="px-5 py-3.5 text-slate-600">{{ p.categoryName }}</td>
                      <td class="px-5 py-3.5">
                        <span class="font-bold text-indigo-600">₹{{ p.price | number:'1.2-2' }}</span>
                        @if (p.discountedPrice) {
                          <span class="text-xs text-slate-400 line-through ml-1">₹{{ p.discountedPrice | number:'1.2-2' }}</span>
                        }
                      </td>
                      <td class="px-5 py-3.5">
                        <span [class]="p.stock > 10 ? 'text-emerald-600' : p.stock > 0 ? 'text-amber-600' : 'text-red-500'" class="font-medium">{{ p.stock }}</span>
                      </td>
                      <td class="px-5 py-3.5">
                        <span [class]="p.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'" class="text-xs font-semibold px-2.5 py-1 rounded-full">
                          {{ p.isActive ? 'Active' : 'Inactive' }}
                        </span>
                        @if (p.isFeatured) {
                          <span class="bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-0.5 rounded-full ml-1">Featured</span>
                        }
                      </td>
                      <td class="px-5 py-3.5">
                        <div class="flex gap-2">
                          <button (click)="openProductModal(p)"
                            class="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors flex items-center gap-1">
                            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                            Edit
                          </button>
                          <button (click)="confirmDelete(p)"
                            class="bg-red-50 text-red-600 hover:bg-red-100 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors flex items-center gap-1">
                            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }
      </div>
    </div>

    <!-- Product Add/Edit Modal -->
    @if (showProductModal()) {
      <div class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" (click)="closeProductModal()">
        <div class="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" (click)="$event.stopPropagation()">
          <div class="bg-gradient-to-r from-indigo-600 to-cyan-600 p-6 rounded-t-3xl flex items-center justify-between">
            <h2 class="text-white font-bold text-lg">{{ editingProduct() ? 'Edit Product' : 'Add New Product' }}</h2>
            <button (click)="closeProductModal()" class="text-white/70 hover:text-white transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <div class="p-6 space-y-4">
            @if (formError()) {
              <div class="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">{{ formError() }}</div>
            }
            <div class="grid grid-cols-2 gap-4">
              <div class="col-span-2">
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Product Name *</label>
                <input [(ngModel)]="productForm.name" class="input-field text-sm" placeholder="e.g. MacBook Pro 14-inch"/>
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Category *</label>
                <select [(ngModel)]="productForm.categoryId" class="input-field text-sm">
                  <option [value]="0" disabled>Select category</option>
                  @for (cat of categories(); track cat.id) {
                    <option [value]="cat.id">{{ cat.name }}</option>
                  }
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Brand</label>
                <input [(ngModel)]="productForm.brand" class="input-field text-sm" placeholder="e.g. Apple"/>
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Price *</label>
                <input [(ngModel)]="productForm.price" type="number" min="0" step="0.01" class="input-field text-sm" placeholder="0.00"/>
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Discounted Price</label>
                <input [(ngModel)]="productForm.discountedPrice" type="number" min="0" step="0.01" class="input-field text-sm" placeholder="Leave empty for no discount"/>
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Stock Quantity *</label>
                <input [(ngModel)]="productForm.stock" type="number" min="0" class="input-field text-sm" placeholder="0"/>
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">SKU</label>
                <input [(ngModel)]="productForm.sku" class="input-field text-sm" placeholder="e.g. MBP-14-2024"/>
              </div>
              <div class="col-span-2">
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Image URL</label>
                <input [(ngModel)]="productForm.imageUrl" class="input-field text-sm" placeholder="https://..."/>
              </div>
              <div class="col-span-2">
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Tags (comma separated)</label>
                <input [(ngModel)]="productForm.tags" class="input-field text-sm" placeholder="laptop, apple, m3"/>
              </div>
              <div class="col-span-2">
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Description *</label>
                <textarea [(ngModel)]="productForm.description" rows="3" class="input-field text-sm resize-none" placeholder="Product description..."></textarea>
              </div>
              <div class="flex items-center gap-2">
                <input type="checkbox" [(ngModel)]="productForm.isFeatured" id="featured" class="accent-indigo-500 w-4 h-4"/>
                <label for="featured" class="text-sm text-slate-700 cursor-pointer">Mark as Featured</label>
              </div>
              <div class="flex items-center gap-2">
                <input type="checkbox" [(ngModel)]="productForm.generateAIDescription" id="aiDesc" class="accent-indigo-500 w-4 h-4"/>
                <label for="aiDesc" class="text-sm text-slate-700 cursor-pointer">Generate AI Description</label>
              </div>
            </div>

            <div class="flex gap-3 pt-2">
              <button (click)="saveProduct()" [disabled]="savingProduct()"
                class="btn-primary flex-1 flex items-center justify-center gap-2">
                @if (savingProduct()) {
                  <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                  Saving...
                } @else {
                  {{ editingProduct() ? 'Save Changes' : 'Add Product' }}
                }
              </button>
              <button (click)="closeProductModal()" class="btn-secondary px-6">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    }

    <!-- Delete Confirm Modal -->
    @if (deleteTarget()) {
      <div class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-sm text-center">
          <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
          </div>
          <h3 class="text-xl font-bold text-slate-800 mb-2">Delete Product?</h3>
          <p class="text-slate-500 text-sm mb-6">
            Are you sure you want to delete <span class="font-semibold text-slate-700">{{ deleteTarget()!.name }}</span>? This action cannot be undone.
          </p>
          <div class="flex gap-3">
            <button (click)="deleteProduct()" [disabled]="deletingProduct()"
              class="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-colors text-sm">
              {{ deletingProduct() ? 'Deleting...' : 'Yes, Delete' }}
            </button>
            <button (click)="deleteTarget.set(null)" class="flex-1 btn-secondary text-sm">Cancel</button>
          </div>
        </div>
      </div>
    }
  `
})
export class AdminDashboardComponent implements OnInit {
  stats = signal<DashboardStats | null>(null);
  orders = signal<Order[]>([]);
  users = signal<AdminUser[]>([]);
  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);

  loadingStats = signal(true);
  loadingOrders = signal(true);
  loadingUsers = signal(true);
  loadingProducts = signal(true);

  activeTab = signal('orders');
  showProductModal = signal(false);
  editingProduct = signal<Product | null>(null);
  deleteTarget = signal<Product | null>(null);
  savingProduct = signal(false);
  deletingProduct = signal(false);
  formError = signal('');

  productForm: CreateProduct = this.emptyForm();

  tabs = [
    { id: 'orders', label: 'Orders' },
    { id: 'users', label: 'Users' },
    { id: 'products', label: 'Products' }
  ];

  constructor(
    private http: HttpClient,
    private orderService: OrderService,
    private productService: ProductService
  ) {}

  ngOnInit() {
    this.http.get<DashboardStats>(`${environment.apiUrl}/admin/dashboard`).subscribe({
      next: s => { this.stats.set(s); this.loadingStats.set(false); },
      error: () => this.loadingStats.set(false)
    });
    this.orderService.getAll(1, 50).subscribe({
      next: (res: any) => { this.orders.set(res.items || res || []); this.loadingOrders.set(false); },
      error: () => this.loadingOrders.set(false)
    });
    this.http.get<AdminUser[]>(`${environment.apiUrl}/admin/users`).subscribe({
      next: u => { this.users.set(u); this.loadingUsers.set(false); },
      error: () => this.loadingUsers.set(false)
    });
    this.productService.getProducts({ pageSize: 100 }).subscribe({
      next: res => { this.products.set(res.products || []); this.loadingProducts.set(false); },
      error: () => this.loadingProducts.set(false)
    });
    this.productService.getCategories().subscribe(c => this.categories.set(c));
  }

  // ── Product Modal ──────────────────────────────────────────────
  openProductModal(product?: Product) {
    this.formError.set('');
    if (product) {
      this.editingProduct.set(product);
      this.productForm = {
        name: product.name,
        description: product.description,
        price: product.price,
        discountedPrice: product.discountedPrice,
        stock: product.stock,
        categoryId: product.categoryId,
        imageUrl: product.imageUrl,
        tags: product.tags,
        brand: product.brand,
        sku: product.sku,
        isFeatured: product.isFeatured,
        generateAIDescription: false
      };
    } else {
      this.editingProduct.set(null);
      this.productForm = this.emptyForm();
    }
    this.showProductModal.set(true);
  }

  closeProductModal() {
    this.showProductModal.set(false);
    this.editingProduct.set(null);
    this.formError.set('');
  }

  saveProduct() {
    if (!this.productForm.name || !this.productForm.description || !this.productForm.price || !this.productForm.categoryId) {
      this.formError.set('Please fill in all required fields (name, description, price, category).');
      return;
    }
    this.savingProduct.set(true);
    this.formError.set('');

    const editing = this.editingProduct();
    const request$ = editing
      ? this.productService.update(editing.id, this.productForm)
      : this.productService.create(this.productForm);

    request$.subscribe({
      next: saved => {
        if (editing) {
          this.products.update(list => list.map(p => p.id === saved.id ? saved : p));
        } else {
          this.products.update(list => [saved, ...list]);
        }
        this.savingProduct.set(false);
        this.closeProductModal();
      },
      error: err => {
        this.formError.set(err.error?.message || 'Failed to save product. Please try again.');
        this.savingProduct.set(false);
      }
    });
  }

  // ── Delete ─────────────────────────────────────────────────────
  confirmDelete(product: Product) {
    this.deleteTarget.set(product);
  }

  deleteProduct() {
    const target = this.deleteTarget();
    if (!target) return;
    this.deletingProduct.set(true);
    this.productService.delete(target.id).subscribe({
      next: () => {
        this.products.update(list => list.filter(p => p.id !== target.id));
        this.deleteTarget.set(null);
        this.deletingProduct.set(false);
      },
      error: () => this.deletingProduct.set(false)
    });
  }

  // ── Orders / Users ─────────────────────────────────────────────
  updateOrderStatus(orderId: number, status: string) {
    this.orderService.updateStatus(orderId, { status }).subscribe({
      next: () => this.orders.update(list => list.map(o => o.id === orderId ? { ...o, status } : o))
    });
  }

  toggleUserStatus(userId: number) {
    this.http.put(`${environment.apiUrl}/admin/users/${userId}/toggle-status`, {}).subscribe({
      next: () => this.users.update(list => list.map(u => u.id === userId ? { ...u, isActive: !u.isActive } : u))
    });
  }

  getStatusClass(status: string) {
    const map: Record<string, string> = {
      'Pending': 'bg-amber-100 text-amber-700', 'Processing': 'bg-blue-100 text-blue-700',
      'Shipped': 'bg-indigo-100 text-indigo-700', 'Delivered': 'bg-emerald-100 text-emerald-700',
      'Cancelled': 'bg-red-100 text-red-600'
    };
    return map[status] ?? 'bg-slate-100 text-slate-600';
  }

  private emptyForm(): CreateProduct {
    return { name: '', description: '', price: 0, stock: 0, categoryId: 0, isFeatured: false, generateAIDescription: false };
  }
}
