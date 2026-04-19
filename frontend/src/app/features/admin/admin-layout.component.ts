import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLinkActive],
  template: `
    <div class="flex min-h-screen bg-slate-950">
      <!-- Sidebar -->
      <aside class="w-64 flex-shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col">
        <!-- Logo -->
        <div class="p-5 border-b border-slate-800">
          <a routerLink="/" class="flex items-center gap-2.5">
            <div class="w-9 h-9 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
              <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
              </svg>
            </div>
            <div>
              <p class="text-white font-bold text-sm leading-none">EcommerceAI</p>
              <p class="text-amber-400 text-xs font-semibold mt-0.5">Admin Panel</p>
            </div>
          </a>
        </div>

        <!-- Nav -->
        <nav class="flex-1 p-4 space-y-1 overflow-y-auto">
          <p class="text-slate-500 text-xs font-semibold uppercase tracking-wider px-3 mb-2">Overview</p>
          <a routerLink="/admin" [routerLinkActiveOptions]="{exact:true}" routerLinkActive="bg-amber-500/10 text-amber-400 border-l-2 border-amber-400"
            class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all text-sm font-medium">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
            Dashboard
          </a>

          <p class="text-slate-500 text-xs font-semibold uppercase tracking-wider px-3 mb-2 mt-4">Catalog</p>
          <a routerLink="/admin/products" routerLinkActive="bg-indigo-500/10 text-indigo-400 border-l-2 border-indigo-400"
            class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all text-sm font-medium">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
            Products
          </a>
          <a routerLink="/admin/categories" routerLinkActive="bg-indigo-500/10 text-indigo-400 border-l-2 border-indigo-400"
            class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all text-sm font-medium">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/></svg>
            Categories
          </a>

          <p class="text-slate-500 text-xs font-semibold uppercase tracking-wider px-3 mb-2 mt-4">Commerce</p>
          <a routerLink="/admin/orders" routerLinkActive="bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400"
            class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all text-sm font-medium">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
            Orders
          </a>
          <a routerLink="/admin/reviews" routerLinkActive="bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400"
            class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all text-sm font-medium">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/></svg>
            Reviews
          </a>

          <p class="text-slate-500 text-xs font-semibold uppercase tracking-wider px-3 mb-2 mt-4">People</p>
          <a routerLink="/admin/users" routerLinkActive="bg-emerald-500/10 text-emerald-400 border-l-2 border-emerald-400"
            class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all text-sm font-medium">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
            Users
          </a>
        </nav>

        <!-- Footer -->
        <div class="p-4 border-t border-slate-800">
          <div class="flex items-center gap-3 mb-3">
            <div class="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg flex items-center justify-center text-white text-xs font-bold">
              {{ auth.user()?.firstName?.[0] }}{{ auth.user()?.lastName?.[0] }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-white text-xs font-semibold truncate">{{ auth.user()?.firstName }} {{ auth.user()?.lastName }}</p>
              <p class="text-slate-400 text-xs truncate">{{ auth.user()?.email }}</p>
            </div>
          </div>
          <a routerLink="/" class="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-2">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
            Back to Store
          </a>
        </div>
      </aside>

      <!-- Main content -->
      <div class="flex-1 flex flex-col min-w-0">
        <!-- Top bar -->
        <header class="bg-slate-900 border-b border-slate-800 px-8 py-4 flex items-center justify-between flex-shrink-0">
          <div class="flex items-center gap-3">
            <div class="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
            <span class="text-slate-400 text-sm">System Online</span>
          </div>
          <div class="flex items-center gap-3">
            <span class="text-slate-500 text-xs">{{ today | date:'fullDate' }}</span>
            <span class="bg-amber-500/20 text-amber-400 text-xs font-semibold px-2.5 py-1 rounded-full border border-amber-500/30">Admin</span>
          </div>
        </header>

        <!-- Page content -->
        <div class="flex-1 overflow-auto bg-slate-950">
          <router-outlet/>
        </div>
      </div>
    </div>
  `
})
export class AdminLayoutComponent {
  today = new Date();
  constructor(public auth: AuthService) {}
}
