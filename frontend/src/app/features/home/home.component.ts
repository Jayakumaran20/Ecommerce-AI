import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { Product, Category } from '../../core/models/product.models';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, ProductCardComponent],
  template: `
    <!-- Hero -->
    <section class="relative bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 overflow-hidden min-h-[92vh] flex items-center">
      <!-- Background blobs -->
      <div class="absolute top-20 left-20 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl"></div>
      <div class="absolute bottom-20 right-20 w-80 h-80 bg-cyan-500/15 rounded-full blur-3xl"></div>
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-800/10 rounded-full blur-3xl"></div>

      <div class="max-w-7xl mx-auto px-6 py-24 relative z-10">
        <div class="grid md:grid-cols-2 gap-12 items-center">
          <div class="animate-fade-in">
            <div class="inline-flex items-center gap-2 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v3"/>
              </svg>
              Powered by Azure OpenAI GPT-4
            </div>
            <h1 class="text-5xl md:text-6xl font-black text-white leading-tight mb-6">
              Shop Smarter<br/>
              <span class="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">with AI</span>
            </h1>
            <p class="text-slate-300 text-xl leading-relaxed mb-8">
              Experience the future of e-commerce with personalized AI recommendations, intelligent search, and a 24/7 shopping assistant.
            </p>
            <div class="flex flex-wrap gap-4">
              <a routerLink="/products" class="btn-primary flex items-center gap-2 text-base">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
                </svg>
                Shop Now
              </a>
              @if (!auth.isLoggedIn()) {
                <a routerLink="/auth/register" class="btn-secondary flex items-center gap-2 text-base">
                  Get Started Free
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/>
                  </svg>
                </a>
              }
            </div>
            <!-- Stats -->
            <div class="flex gap-8 mt-12 pt-8 border-t border-white/10">
              <div>
                <p class="text-2xl font-bold text-white">10K+</p>
                <p class="text-slate-400 text-sm">Products</p>
              </div>
              <div>
                <p class="text-2xl font-bold text-white">50K+</p>
                <p class="text-slate-400 text-sm">Happy Customers</p>
              </div>
              <div>
                <p class="text-2xl font-bold text-white">99%</p>
                <p class="text-slate-400 text-sm">Satisfaction</p>
              </div>
            </div>
          </div>

          <!-- Hero visual -->
          <div class="hidden md:block animate-fade-in">
            <div class="relative">
              <div class="w-full h-96 bg-gradient-to-br from-indigo-500/30 to-cyan-500/20 rounded-3xl border border-white/10 overflow-hidden glass p-6">
                <!-- AI Chat Preview -->
                <div class="absolute top-6 right-6 bg-white/95 rounded-2xl shadow-xl p-4 w-56 animate-slide-up">
                  <p class="text-xs font-semibold text-slate-500 mb-2">AI Assistant</p>
                  <p class="text-sm text-slate-700">"I found 3 laptops matching your budget with top ratings!"</p>
                  <div class="flex gap-1 mt-2">
                    <span class="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style="animation-delay:0ms"></span>
                    <span class="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style="animation-delay:150ms"></span>
                    <span class="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style="animation-delay:300ms"></span>
                  </div>
                </div>
                <!-- Product cards preview -->
                <div class="mt-20 space-y-3">
                  @for (item of heroItems; track item.name) {
                    <div class="bg-white/90 rounded-xl p-3 flex items-center gap-3 shadow-sm">
                      <div class="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center text-lg">{{ item.emoji }}</div>
                      <div class="flex-1">
                        <p class="text-xs font-semibold text-slate-700">{{ item.name }}</p>
                        <p class="text-xs text-indigo-600 font-bold">{{ item.price }}</p>
                      </div>
                      <div class="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center">
                        <svg class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/>
                        </svg>
                      </div>
                    </div>
                  }
                </div>
              </div>
              <!-- Floating badge -->
              <div class="absolute -bottom-4 -left-4 bg-gradient-to-br from-emerald-500 to-teal-400 text-white rounded-2xl px-4 py-2.5 shadow-xl text-sm font-semibold">
                🤖 AI Recommendations Live
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- AI Features Strip -->
    <section class="bg-gradient-to-r from-indigo-600 to-cyan-600 py-8">
      <div class="max-w-7xl mx-auto px-6">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6 text-white text-center">
          @for (f of aiFeatures; track f.title) {
            <div class="flex flex-col items-center gap-2">
              <div class="text-2xl">{{ f.icon }}</div>
              <p class="font-semibold text-sm">{{ f.title }}</p>
              <p class="text-indigo-200 text-xs">{{ f.desc }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- Categories -->
    <section class="max-w-7xl mx-auto px-6 py-16">
      <div class="text-center mb-10">
        <h2 class="text-4xl font-bold text-slate-800 mb-2">Browse Categories</h2>
        <p class="text-slate-500">Find exactly what you're looking for</p>
      </div>
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        @if (loadingCategories()) {
          @for (i of [1,2,3,4,5]; track i) {
            <div class="skeleton h-28 rounded-2xl"></div>
          }
        }
        @for (cat of categories(); track cat.id) {
          <a [routerLink]="['/products']" [queryParams]="{categoryId: cat.id}"
            class="card hover-lift flex flex-col items-center justify-center p-6 text-center cursor-pointer group">
            <div class="w-14 h-14 bg-indigo-100 group-hover:bg-indigo-600 rounded-2xl flex items-center justify-center mb-3 transition-colors">
              <span class="text-2xl">{{ getCategoryEmoji(cat.name) }}</span>
            </div>
            <p class="font-semibold text-slate-700 group-hover:text-indigo-600 text-sm transition-colors">{{ cat.name }}</p>
          </a>
        }
      </div>
    </section>

    <!-- Featured Products -->
    <section class="bg-slate-50 py-16">
      <div class="max-w-7xl mx-auto px-6">
        <div class="flex items-center justify-between mb-10">
          <div>
            <h2 class="text-4xl font-bold text-slate-800 mb-1">Featured Products</h2>
            <p class="text-slate-500">Curated picks just for you</p>
          </div>
          <a routerLink="/products" class="btn-secondary text-sm hidden md:flex items-center gap-2">
            View All <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
          </a>
        </div>
        @if (loadingFeatured()) {
          <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
            @for (i of [1,2,3,4]; track i) {
              <div class="skeleton h-72 rounded-2xl"></div>
            }
          </div>
        } @else {
          <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            @for (product of featuredProducts(); track product.id) {
              <app-product-card [product]="product" (addToCart)="onAddToCart($event)"/>
            }
          </div>
        }
      </div>
    </section>

    <!-- AI Banner -->
    <section class="max-w-7xl mx-auto px-6 py-16">
      <div class="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-10 md:p-16 relative overflow-hidden">
        <div class="absolute top-0 right-0 w-72 h-72 bg-indigo-600/20 rounded-full blur-3xl"></div>
        <div class="absolute bottom-0 left-0 w-56 h-56 bg-cyan-500/15 rounded-full blur-3xl"></div>
        <div class="relative z-10 flex flex-col md:flex-row items-center gap-8">
          <div class="flex-1">
            <div class="inline-flex items-center gap-2 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-3 py-1.5 rounded-full text-xs font-medium mb-4">
              🤖 Azure OpenAI GPT-4
            </div>
            <h2 class="text-4xl font-black text-white mb-4">Your AI Shopping<br/><span class="text-cyan-400">Assistant is Ready</span></h2>
            <p class="text-slate-300 text-lg mb-6">Get personalized product recommendations, compare prices, and find the best deals — all through natural conversation.</p>
            <div class="flex flex-wrap gap-3">
              @if (auth.isLoggedIn()) {
                <button class="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-semibold transition-colors flex items-center gap-2">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/></svg>
                  Chat with AI (bottom-right)
                </button>
              } @else {
                <a routerLink="/auth/register" class="bg-gradient-to-r from-indigo-500 to-cyan-500 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all">
                  Try AI Assistant Free →
                </a>
              }
            </div>
          </div>
          <div class="w-full md:w-80 bg-white/10 backdrop-blur rounded-2xl border border-white/20 p-5">
            <p class="text-slate-400 text-xs mb-3 font-medium">SAMPLE CONVERSATION</p>
            @for (m of sampleChat; track m.role+m.text) {
              <div [class]="m.role === 'user' ? 'flex justify-end mb-2' : 'flex justify-start mb-2'">
                <div [class]="m.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white/20 text-white'" class="rounded-xl px-3 py-2 text-xs max-w-[80%]">{{ m.text }}</div>
              </div>
            }
          </div>
        </div>
      </div>
    </section>
  `
})
export class HomeComponent implements OnInit {
  featuredProducts = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  loadingFeatured = signal(true);
  loadingCategories = signal(true);

  heroItems = [
    { emoji: '💻', name: 'MacBook Pro M3', price: '$1,999' },
    { emoji: '📱', name: 'iPhone 15 Pro', price: '$999' },
    { emoji: '🎧', name: 'AirPods Pro', price: '$249' },
  ];

  aiFeatures = [
    { icon: '🤖', title: 'AI Chatbot', desc: 'GPT-4 powered assistant' },
    { icon: '🎯', title: 'Smart Recs', desc: 'Personalized picks' },
    { icon: '🔍', title: 'Semantic Search', desc: 'Natural language search' },
    { icon: '😊', title: 'Sentiment AI', desc: 'Review analysis' },
  ];

  sampleChat = [
    { role: 'user', text: 'I need a gaming laptop under $1500' },
    { role: 'bot', text: 'Great! I found 3 perfect options with RTX 4060. The ASUS ROG Strix has the best reviews at $1,299!' },
    { role: 'user', text: 'Does it have good battery life?' },
  ];

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    public auth: AuthService
  ) {}

  ngOnInit() {
    this.productService.getFeatured(8).subscribe({
      next: p => { this.featuredProducts.set(p); this.loadingFeatured.set(false); },
      error: () => this.loadingFeatured.set(false)
    });
    this.productService.getCategories().subscribe({
      next: c => { this.categories.set(c); this.loadingCategories.set(false); },
      error: () => this.loadingCategories.set(false)
    });
  }

  getCategoryEmoji(name: string): string {
    const map: Record<string, string> = {
      'Electronics': '💻', 'Clothing': '👗', 'Books': '📚',
      'Home & Garden': '🏠', 'Sports': '⚽', 'Beauty': '💄',
      'Toys': '🧸', 'Food': '🍎', 'Automotive': '🚗', 'Health': '💊'
    };
    return map[name] ?? '📦';
  }

  onAddToCart(product: Product) {
    if (!this.auth.isLoggedIn()) return;
    this.cartService.addItem({ productId: product.id, quantity: 1 }).subscribe();
  }
}
