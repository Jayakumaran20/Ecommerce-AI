import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="max-w-3xl mx-auto px-6 py-12 min-h-screen">
      <h1 class="text-3xl font-black text-slate-800 mb-8">My Profile</h1>

      <div class="card p-8">
        <!-- Avatar -->
        <div class="flex items-center gap-5 mb-8 pb-8 border-b border-slate-100">
          <div class="w-20 h-20 bg-gradient-to-br from-indigo-500 to-cyan-400 rounded-2xl flex items-center justify-center text-white text-3xl font-bold shadow-lg">
            {{ auth.user()?.firstName?.[0] }}{{ auth.user()?.lastName?.[0] }}
          </div>
          <div>
            <h2 class="text-xl font-bold text-slate-800">{{ auth.user()?.firstName }} {{ auth.user()?.lastName }}</h2>
            <p class="text-slate-400">{{ auth.user()?.email }}</p>
            <span [class]="auth.isAdmin() ? 'bg-amber-100 text-amber-700' : 'bg-indigo-100 text-indigo-700'"
              class="text-xs font-semibold px-2.5 py-0.5 rounded-full mt-1 inline-block">
              {{ auth.isAdmin() ? 'Admin' : 'Customer' }}
            </span>
          </div>
        </div>

        @if (saved()) {
          <div class="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl px-4 py-3 text-sm mb-5 flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
            Profile updated successfully!
          </div>
        }

        <div class="grid grid-cols-2 gap-4 mb-6">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5">First Name</label>
            <input [value]="auth.user()?.firstName" readonly class="input-field text-sm bg-slate-50"/>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5">Last Name</label>
            <input [value]="auth.user()?.lastName" readonly class="input-field text-sm bg-slate-50"/>
          </div>
          <div class="col-span-2">
            <label class="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
            <input [value]="auth.user()?.email" readonly class="input-field text-sm bg-slate-50"/>
          </div>
        </div>

        <div class="border-t border-slate-100 pt-6">
          <h3 class="font-semibold text-slate-700 mb-4">Quick Links</h3>
          <div class="grid grid-cols-2 gap-3">
            <a routerLink="/orders" class="btn-secondary text-sm text-center flex items-center justify-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
              My Orders
            </a>
            <a routerLink="/cart" class="btn-secondary text-sm text-center flex items-center justify-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
              Shopping Cart
            </a>
            @if (auth.isAdmin()) {
              <a routerLink="/admin" class="btn-primary text-sm text-center flex items-center justify-center gap-2 col-span-2">
                Admin Dashboard
              </a>
            }
          </div>
        </div>
      </div>
    </div>
  `
})
export class ProfileComponent {
  saved = signal(false);
  constructor(public auth: AuthService) {}
}
