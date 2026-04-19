import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <nav class="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 sticky top-0 z-50 shadow-xl">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">

          <!-- Logo -->
          <a routerLink="/" class="flex items-center gap-2 group">
            <div class="w-9 h-9 bg-gradient-to-br from-indigo-500 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
            </div>
            <span class="text-white font-bold text-xl tracking-tight">Ecommerce<span class="text-cyan-400">AI</span></span>
          </a>

          <!-- Search -->
          <div class="hidden md:flex flex-1 max-w-md mx-8">
            <div class="relative w-full">
              <input [(ngModel)]="searchQuery" (keyup.enter)="onSearch()"
                placeholder="Search products with AI..."
                class="w-full bg-white/10 text-white placeholder-slate-400 border border-white/20
                       rounded-xl px-4 py-2.5 pr-10 focus:outline-none focus:bg-white/20 focus:border-indigo-400
                       transition-all text-sm"/>
              <button (click)="onSearch()" class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                </svg>
              </button>
            </div>
          </div>

          <!-- Nav links -->
          <div class="hidden md:flex items-center gap-1">
            <a routerLink="/products" routerLinkActive="text-indigo-300" class="text-slate-300 hover:text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors">Products</a>

            @if (auth.isLoggedIn()) {
              <!-- Cart -->
              <a routerLink="/cart" class="relative text-slate-300 hover:text-white p-2 rounded-lg transition-colors">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
                </svg>
                @if (cartService.itemCount() > 0) {
                  <span class="absolute -top-1 -right-1 bg-indigo-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-bounce">
                    {{ cartService.itemCount() }}
                  </span>
                }
              </a>

              <!-- Orders -->
              <a routerLink="/orders" routerLinkActive="text-indigo-300" class="text-slate-300 hover:text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors">Orders</a>

              <!-- Admin -->
              @if (auth.isAdmin()) {
                <a routerLink="/admin" routerLinkActive="text-amber-300" class="text-amber-400 hover:text-amber-300 px-3 py-2 rounded-lg text-sm font-medium transition-colors">Admin</a>
              }

              <!-- User Menu -->
              <div class="relative ml-2">
                <button (click)="menuOpen.set(!menuOpen())"
                  class="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded-xl text-sm font-medium transition-all">
                  <div class="w-7 h-7 bg-gradient-to-br from-indigo-400 to-cyan-400 rounded-full flex items-center justify-center text-xs font-bold">
                    {{ auth.user()?.firstName?.[0] }}{{ auth.user()?.lastName?.[0] }}
                  </div>
                  <span>{{ auth.user()?.firstName }}</span>
                  <svg class="w-4 h-4 transition-transform" [class.rotate-180]="menuOpen()" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                  </svg>
                </button>
                @if (menuOpen()) {
                  <div class="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50 animate-fade-in">
                    <a routerLink="/profile" (click)="menuOpen.set(false)" class="flex items-center gap-2 px-4 py-3 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors text-sm">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                      Profile
                    </a>
                    <a routerLink="/orders" (click)="menuOpen.set(false)" class="flex items-center gap-2 px-4 py-3 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors text-sm">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
                      My Orders
                    </a>
                    <hr class="border-slate-100"/>
                    <button (click)="logout()" class="flex items-center gap-2 w-full px-4 py-3 text-red-600 hover:bg-red-50 transition-colors text-sm">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
                      Logout
                    </button>
                  </div>
                }
              </div>
            } @else {
              <a routerLink="/auth/login" class="text-slate-300 hover:text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors">Login</a>
              <a routerLink="/auth/register" class="bg-gradient-to-r from-indigo-500 to-cyan-500 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-indigo-500/30 transition-all">Get Started</a>
            }
          </div>

          <!-- Mobile menu button -->
          <button (click)="mobileOpen.set(!mobileOpen())" class="md:hidden text-slate-300 hover:text-white p-2">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="mobileOpen() ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'"/>
            </svg>
          </button>
        </div>

        <!-- Mobile menu -->
        @if (mobileOpen()) {
          <div class="md:hidden pb-4 space-y-1 animate-slide-up">
            <input [(ngModel)]="searchQuery" (keyup.enter)="onSearch()"
              placeholder="Search products..."
              class="w-full bg-white/10 text-white placeholder-slate-400 border border-white/20 rounded-xl px-4 py-2.5 mb-2 text-sm focus:outline-none focus:bg-white/20"/>
            <a routerLink="/products" (click)="mobileOpen.set(false)" class="block text-slate-300 hover:text-white px-3 py-2 rounded-lg text-sm">Products</a>
            @if (auth.isLoggedIn()) {
              <a routerLink="/cart" (click)="mobileOpen.set(false)" class="block text-slate-300 hover:text-white px-3 py-2 rounded-lg text-sm">Cart ({{ cartService.itemCount() }})</a>
              <a routerLink="/orders" (click)="mobileOpen.set(false)" class="block text-slate-300 hover:text-white px-3 py-2 rounded-lg text-sm">Orders</a>
              @if (auth.isAdmin()) {
                <a routerLink="/admin" (click)="mobileOpen.set(false)" class="block text-amber-400 px-3 py-2 rounded-lg text-sm">Admin</a>
              }
              <button (click)="logout()" class="block w-full text-left text-red-400 px-3 py-2 rounded-lg text-sm">Logout</button>
            } @else {
              <a routerLink="/auth/login" (click)="mobileOpen.set(false)" class="block text-slate-300 hover:text-white px-3 py-2 rounded-lg text-sm">Login</a>
              <a routerLink="/auth/register" (click)="mobileOpen.set(false)" class="block text-indigo-400 px-3 py-2 rounded-lg text-sm font-semibold">Get Started</a>
            }
          </div>
        }
      </div>
    </nav>
  `
})
export class NavbarComponent implements OnInit {
  searchQuery = '';
  menuOpen = signal(false);
  mobileOpen = signal(false);

  constructor(
    public auth: AuthService,
    public cartService: CartService,
    private router: Router
  ) {}

  ngOnInit() {
    if (this.auth.isLoggedIn()) {
      this.cartService.load().subscribe();
    }
  }

  onSearch() {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/products'], { queryParams: { search: this.searchQuery } });
      this.searchQuery = '';
    }
  }

  logout() {
    this.menuOpen.set(false);
    this.mobileOpen.set(false);
    this.cartService.reset();
    this.auth.logout();
  }
}
