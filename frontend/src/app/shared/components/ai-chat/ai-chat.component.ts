import { Component, signal, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AiService } from '../../../core/services/ai.service';
import { AuthService } from '../../../core/services/auth.service';
import { ChatMessage, ProductSuggestion } from '../../../core/models/ai.models';

@Component({
  selector: 'app-ai-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <!-- Floating Button -->
    @if (!isOpen()) {
      <button (click)="isOpen.set(true)"
        class="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-br from-indigo-600 to-cyan-500 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform ai-glow z-50">
        <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v3"/>
        </svg>
        <span class="absolute -top-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full animate-bounce-sm"></span>
      </button>
    }

    <!-- Chat Window -->
    @if (isOpen()) {
      <div class="fixed bottom-6 right-6 w-96 max-h-[85vh] flex flex-col bg-white rounded-3xl shadow-2xl border border-slate-100 z-50 animate-slide-up overflow-hidden">
        <!-- Header -->
        <div class="bg-gradient-to-r from-indigo-600 to-cyan-600 p-4 flex items-center justify-between flex-shrink-0">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
              <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v3"/>
              </svg>
            </div>
            <div>
              <p class="text-white font-semibold text-sm">AI Shopping Assistant</p>
              <p class="text-indigo-200 text-xs flex items-center gap-1">
                <span class="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span> Always online
              </p>
            </div>
          </div>
          <button (click)="isOpen.set(false)" class="text-white/70 hover:text-white transition-colors p-1">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <!-- Messages -->
        <div #messagesEnd class="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50 min-h-0" style="max-height:400px">
          @if (messages().length === 0) {
            <div class="text-center py-6">
              <div class="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <svg class="w-8 h-8 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/>
                </svg>
              </div>
              <p class="text-slate-600 font-semibold text-sm">Hi! I'm your AI Shopping Assistant</p>
              <p class="text-slate-400 text-xs mt-1">Ask me about products, recommendations, or anything!</p>
              <div class="flex flex-wrap gap-2 justify-center mt-3">
                @for (q of quickQuestions; track q) {
                  <button (click)="sendMessage(q)" class="bg-white text-indigo-600 border border-indigo-200 text-xs px-3 py-1.5 rounded-full hover:bg-indigo-50 transition-colors">{{ q }}</button>
                }
              </div>
            </div>
          }

          @for (msg of messages(); track $index) {
            <div [class]="msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'">
              <div [class]="msg.role === 'user'
                ? 'bg-gradient-to-br from-indigo-500 to-indigo-600 text-white rounded-2xl rounded-tr-sm px-4 py-2.5 max-w-[80%] text-sm'
                : 'bg-white text-slate-700 rounded-2xl rounded-tl-sm px-4 py-2.5 max-w-[85%] text-sm shadow-sm border border-slate-100'">
                <p [class]="msg.role === 'user' ? '' : 'text-slate-700'" style="white-space: pre-wrap">{{ msg.content }}</p>
                @if (msg.suggestions && msg.suggestions.length > 0) {
                  <div class="mt-2 space-y-1.5">
                    @for (p of msg.suggestions; track p.id) {
                      <a [routerLink]="['/products', p.id]" (click)="isOpen.set(false)"
                        class="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 rounded-xl p-2 transition-colors cursor-pointer">
                        <div class="w-8 h-8 bg-indigo-200 rounded-lg flex-shrink-0 overflow-hidden">
                          @if (p.imageUrl) {
                            <img [src]="p.imageUrl" class="w-full h-full object-cover"/>
                          }
                        </div>
                        <div class="flex-1 min-w-0">
                          <p class="text-indigo-800 text-xs font-semibold truncate">{{ p.name }}</p>
                          <p class="text-indigo-600 text-xs">₹{{ p.price | number:'1.2-2' }}</p>
                        </div>
                      </a>
                    }
                  </div>
                }
              </div>
            </div>
          }

          @if (isTyping()) {
            <div class="flex justify-start">
              <div class="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-slate-100">
                <div class="flex gap-1">
                  <span class="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style="animation-delay:0ms"></span>
                  <span class="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style="animation-delay:150ms"></span>
                  <span class="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style="animation-delay:300ms"></span>
                </div>
              </div>
            </div>
          }
          <div #bottom></div>
        </div>

        <!-- Input -->
        @if (!auth.isLoggedIn()) {
          <div class="p-4 bg-amber-50 border-t border-amber-100 text-center flex-shrink-0">
            <p class="text-amber-700 text-xs">
              <a routerLink="/auth/login" (click)="isOpen.set(false)" class="font-semibold hover:underline">Login</a> to chat with AI assistant
            </p>
          </div>
        } @else {
          <div class="p-3 border-t border-slate-100 flex-shrink-0">
            <div class="flex gap-2">
              <input [(ngModel)]="inputText" (keyup.enter)="sendMessage()"
                placeholder="Ask about products..."
                class="flex-1 bg-slate-100 text-slate-700 placeholder-slate-400 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:bg-slate-200 transition-colors"
                [disabled]="isTyping()"/>
              <button (click)="sendMessage()" [disabled]="!inputText.trim() || isTyping()"
                class="w-10 h-10 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl flex items-center justify-center transition-colors flex-shrink-0">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
                </svg>
              </button>
            </div>
          </div>
        }
      </div>
    }
  `
})
export class AiChatComponent implements AfterViewChecked {
  @ViewChild('bottom') private bottom!: ElementRef;

  isOpen = signal(false);
  isTyping = signal(false);
  messages = signal<ChatMessage[]>([]);
  inputText = '';
  sessionId = '';

  quickQuestions = ['Best laptops?', 'Recommend phones', 'Deals today', 'Top rated products'];

  constructor(private aiService: AiService, public auth: AuthService) {}

  ngAfterViewChecked() {
    this.bottom?.nativeElement?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }

  sendMessage(text?: string) {
    const msg = text || this.inputText.trim();
    if (!msg || !this.auth.isLoggedIn()) return;

    this.messages.update(m => [...m, { role: 'user', content: msg, timestamp: new Date() }]);
    this.inputText = '';
    this.isTyping.set(true);

    this.aiService.chat({ message: msg, sessionId: this.sessionId || undefined }).subscribe({
      next: res => {
        this.sessionId = res.sessionId;
        this.messages.update(m => [...m, {
          role: 'assistant', content: res.response, timestamp: new Date(),
          suggestions: res.productSuggestions
        }]);
        this.isTyping.set(false);
      },
      error: () => {
        this.messages.update(m => [...m, {
          role: 'assistant', content: 'Sorry, I\'m having trouble right now. Please try again!', timestamp: new Date()
        }]);
        this.isTyping.set(false);
      }
    });
  }
}
