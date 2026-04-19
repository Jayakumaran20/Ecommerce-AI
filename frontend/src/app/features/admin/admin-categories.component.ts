import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { Category } from '../../core/models/product.models';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-8 space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-white">Categories</h1>
          <p class="text-slate-400 text-sm mt-1">Organise your product catalog</p>
        </div>
        <button (click)="openCreate()" class="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-indigo-500/20">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
          Add Category
        </button>
      </div>

      @if (loading()) {
        <div class="flex items-center justify-center h-48"><div class="w-8 h-8 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div></div>
      } @else {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          @for (cat of categories(); track cat.id) {
            <div class="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-all group">
              <div class="h-32 bg-slate-800 relative overflow-hidden">
                @if (cat.imageUrl) {
                  <img [src]="cat.imageUrl" [alt]="cat.name" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
                } @else {
                  <div class="w-full h-full flex items-center justify-center">
                    <svg class="w-10 h-10 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/></svg>
                  </div>
                }
              </div>
              <div class="p-4">
                <h3 class="text-white font-semibold">{{ cat.name }}</h3>
                @if (cat.description) { <p class="text-slate-500 text-xs mt-1 line-clamp-2">{{ cat.description }}</p> }
                <div class="flex items-center gap-2 mt-3">
                  <button (click)="openEdit(cat)" class="flex-1 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-indigo-600/20 border border-slate-700 hover:border-indigo-500/50 text-slate-400 hover:text-indigo-400 rounded-lg transition-all">Edit</button>
                  <button (click)="deleteCategory(cat)" class="flex-1 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-red-600/20 border border-slate-700 hover:border-red-500/50 text-slate-400 hover:text-red-400 rounded-lg transition-all">Delete</button>
                </div>
              </div>
            </div>
          }
          @if (categories().length === 0) {
            <div class="col-span-4 text-center py-16 text-slate-500">No categories yet. Add one to get started.</div>
          }
        </div>
      }
    </div>

    <!-- Modal -->
    @if (showModal()) {
      <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" (click)="closeModal()">
        <div class="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md" (click)="$event.stopPropagation()">
          <div class="px-6 py-5 border-b border-slate-800 flex items-center justify-between">
            <h2 class="text-lg font-bold text-white">{{ editId() ? 'Edit Category' : 'New Category' }}</h2>
            <button (click)="closeModal()" class="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center text-slate-400 hover:text-white transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <div class="p-6 space-y-4">
            <div>
              <label class="block text-slate-400 text-xs font-semibold mb-1.5 uppercase tracking-wider">Name *</label>
              <input [(ngModel)]="form.name" placeholder="e.g. Electronics" class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors">
            </div>
            <div>
              <label class="block text-slate-400 text-xs font-semibold mb-1.5 uppercase tracking-wider">Description</label>
              <textarea [(ngModel)]="form.description" rows="3" placeholder="Optional description..." class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors resize-none"></textarea>
            </div>
            <div>
              <label class="block text-slate-400 text-xs font-semibold mb-1.5 uppercase tracking-wider">Image URL</label>
              <input [(ngModel)]="form.imageUrl" placeholder="https://..." class="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors">
            </div>
            @if (error()) { <p class="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">{{ error() }}</p> }
          </div>
          <div class="px-6 py-4 border-t border-slate-800 flex justify-end gap-3">
            <button (click)="closeModal()" class="px-4 py-2 text-slate-400 hover:text-white text-sm transition-colors">Cancel</button>
            <button (click)="save()" [disabled]="saving()" class="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-5 py-2 rounded-xl text-sm font-semibold transition-colors">
              @if (saving()) { <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> }
              {{ editId() ? 'Update' : 'Create' }}
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class AdminCategoriesComponent implements OnInit {
  loading = signal(true);
  saving = signal(false);
  showModal = signal(false);
  categories = signal<Category[]>([]);
  editId = signal<number | null>(null);
  error = signal('');
  form: { name: string; description?: string; imageUrl?: string } = { name: '' };

  constructor(private productService: ProductService) {}

  ngOnInit() { this.loadCategories(); }

  loadCategories() {
    this.loading.set(true);
    this.productService.getCategories().subscribe({
      next: (cats) => { this.categories.set(cats); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  openCreate() { this.editId.set(null); this.form = { name: '' }; this.error.set(''); this.showModal.set(true); }
  openEdit(cat: Category) { this.editId.set(cat.id); this.form = { name: cat.name, description: cat.description, imageUrl: cat.imageUrl }; this.error.set(''); this.showModal.set(true); }
  closeModal() { this.showModal.set(false); }

  save() {
    if (!this.form.name.trim()) { this.error.set('Name is required.'); return; }
    this.saving.set(true);
    this.error.set('');
    const obs = this.editId()
      ? this.productService.updateCategory(this.editId()!, this.form)
      : this.productService.createCategory(this.form);
    obs.subscribe({
      next: () => { this.closeModal(); this.loadCategories(); this.saving.set(false); },
      error: (err) => { this.error.set(err?.error?.message ?? 'Failed to save.'); this.saving.set(false); }
    });
  }

  deleteCategory(cat: Category) {
    if (!confirm(`Delete "${cat.name}"?`)) return;
    this.productService.deleteCategory(cat.id).subscribe({
      next: () => this.loadCategories(),
      error: (err) => alert(err?.error?.message ?? 'Failed to delete.')
    });
  }
}
