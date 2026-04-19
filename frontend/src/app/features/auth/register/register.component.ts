import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center px-4 py-12">
      <div class="absolute top-20 right-20 w-72 h-72 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div class="absolute bottom-20 left-20 w-64 h-64 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none"></div>

      <div class="relative z-10 w-full max-w-md">
        <div class="text-center mb-8">
          <a routerLink="/" class="inline-flex items-center gap-2 mb-4">
            <div class="w-10 h-10 bg-gradient-to-br from-indigo-500 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg">
              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
            </div>
            <span class="text-white font-bold text-2xl">Ecommerce<span class="text-cyan-400">AI</span></span>
          </a>
          <h1 class="text-3xl font-black text-white mb-2">Create account</h1>
          <p class="text-slate-400">Start shopping smarter with AI</p>
        </div>

        <div class="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl">
          @if (error()) {
            <div class="bg-red-500/20 border border-red-500/30 text-red-300 rounded-xl px-4 py-3 text-sm mb-4 flex items-center gap-2">
              <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              {{ error() }}
            </div>
          }

          <form (ngSubmit)="onRegister()">
            <div class="space-y-4">
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-slate-300 text-sm font-medium mb-1.5">First name</label>
                  <input [(ngModel)]="form.firstName" name="firstName" type="text" required
                    placeholder="John"
                    class="w-full bg-white/10 text-white placeholder-slate-500 border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-400 focus:bg-white/20 transition-all text-sm"/>
                </div>
                <div>
                  <label class="block text-slate-300 text-sm font-medium mb-1.5">Last name</label>
                  <input [(ngModel)]="form.lastName" name="lastName" type="text" required
                    placeholder="Doe"
                    class="w-full bg-white/10 text-white placeholder-slate-500 border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-400 focus:bg-white/20 transition-all text-sm"/>
                </div>
              </div>
              <div>
                <label class="block text-slate-300 text-sm font-medium mb-1.5">Email address</label>
                <input [(ngModel)]="form.email" name="email" type="email" required
                  placeholder="you@example.com"
                  class="w-full bg-white/10 text-white placeholder-slate-500 border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-400 focus:bg-white/20 transition-all text-sm"/>
              </div>
              <div>
                <label class="block text-slate-300 text-sm font-medium mb-1.5">Password</label>
                <input [(ngModel)]="form.password" name="password" type="password" required
                  placeholder="Min 8 characters"
                  class="w-full bg-white/10 text-white placeholder-slate-500 border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-400 focus:bg-white/20 transition-all text-sm"/>
              </div>
              <div>
                <label class="block text-slate-300 text-sm font-medium mb-1.5">Phone (optional)</label>
                <input [(ngModel)]="form.phone" name="phone" type="tel"
                  placeholder="+1 234 567 8900"
                  class="w-full bg-white/10 text-white placeholder-slate-500 border border-white/20 rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-400 focus:bg-white/20 transition-all text-sm"/>
              </div>
            </div>

            <button type="submit" [disabled]="loading()"
              class="w-full mt-6 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-indigo-500/30 flex items-center justify-center gap-2">
              @if (loading()) {
                <svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Creating account...
              } @else {
                Create Account Free
              }
            </button>
          </form>

          <div class="mt-6 text-center">
            <p class="text-slate-400 text-sm">
              Already have an account?
              <a routerLink="/auth/login" class="text-indigo-400 hover:text-indigo-300 font-semibold ml-1">Sign in</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent {
  form = { firstName: '', lastName: '', email: '', password: '', phone: '' };
  loading = signal(false);
  error = signal('');

  constructor(private authService: AuthService, private router: Router) {}

  onRegister() {
    this.loading.set(true);
    this.error.set('');
    this.authService.register(this.form).subscribe({
      next: () => this.router.navigate(['/']),
      error: err => {
        this.error.set(err.error?.message || 'Registration failed. Please try again.');
        this.loading.set(false);
      }
    });
  }
}
