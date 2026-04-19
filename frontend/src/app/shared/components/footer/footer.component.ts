import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterModule],
  template: `
    <footer class="bg-slate-900 text-slate-400 mt-20">
      <div class="max-w-7xl mx-auto px-4 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div class="col-span-1 md:col-span-2">
          <div class="flex items-center gap-2 mb-4">
            <div class="w-8 h-8 bg-gradient-to-br from-indigo-500 to-cyan-400 rounded-lg flex items-center justify-center">
              <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
            </div>
            <span class="text-white font-bold text-lg">Ecommerce<span class="text-cyan-400">AI</span></span>
          </div>
          <p class="text-sm leading-relaxed mb-4 max-w-xs">The future of shopping, powered by Azure OpenAI. Personalized recommendations, AI chat, and smart search — all in one platform.</p>
          <div class="flex gap-3">
            <div class="flex items-center gap-1.5 bg-indigo-500/20 text-indigo-400 px-3 py-1.5 rounded-full text-xs font-medium">
              <span class="w-1.5 h-1.5 bg-indigo-400 rounded-full"></span> Azure OpenAI
            </div>
            <div class="flex items-center gap-1.5 bg-cyan-500/20 text-cyan-400 px-3 py-1.5 rounded-full text-xs font-medium">
              <span class="w-1.5 h-1.5 bg-cyan-400 rounded-full"></span> .NET 8
            </div>
          </div>
        </div>
        <div>
          <h4 class="text-white font-semibold mb-4 text-sm">Shop</h4>
          <ul class="space-y-2 text-sm">
            <li><a routerLink="/products" class="hover:text-white transition-colors">All Products</a></li>
            <li><a routerLink="/products" [queryParams]="{sortBy:'rating',sortDescending:true}" class="hover:text-white transition-colors">Top Rated</a></li>
            <li><a routerLink="/products" [queryParams]="{featured:true}" class="hover:text-white transition-colors">Featured</a></li>
            <li><a routerLink="/cart" class="hover:text-white transition-colors">Shopping Cart</a></li>
          </ul>
        </div>
        <div>
          <h4 class="text-white font-semibold mb-4 text-sm">Account</h4>
          <ul class="space-y-2 text-sm">
            <li><a routerLink="/auth/login" class="hover:text-white transition-colors">Login</a></li>
            <li><a routerLink="/auth/register" class="hover:text-white transition-colors">Register</a></li>
            <li><a routerLink="/orders" class="hover:text-white transition-colors">My Orders</a></li>
            <li><a routerLink="/profile" class="hover:text-white transition-colors">Profile</a></li>
          </ul>
        </div>
      </div>
      <div class="border-t border-slate-800 px-4 py-5 text-center text-xs">
        <p>© {{ year }} EcommerceAI. Built with ❤️ using Angular 19 + .NET 8 + Azure AI</p>
      </div>
    </footer>
  `
})
export class FooterComponent {
  year = new Date().getFullYear();
}
