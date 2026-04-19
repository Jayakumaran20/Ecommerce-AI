import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, AdminUser } from '../../core/services/admin.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  template: `
    <div class="p-8 space-y-6">
      <div class="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 class="text-2xl font-bold text-white">Users</h1>
          <p class="text-slate-400 text-sm mt-1">Manage customer accounts and roles</p>
        </div>
        <div class="flex gap-2">
          @for (f of filters; track f.value) {
            <button (click)="filterRole = f.value; applyFilter()" [class]="filterRole === f.value ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-slate-900 text-slate-400 border-slate-700 hover:border-slate-600'" class="border px-3 py-1.5 rounded-lg text-xs font-semibold transition-all">{{ f.label }}</button>
          }
        </div>
      </div>

      <!-- Search -->
      <div class="relative max-w-sm">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/></svg>
        <input [(ngModel)]="searchTerm" (ngModelChange)="applyFilter()" placeholder="Search users..." class="w-full pl-9 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 transition-colors">
      </div>

      @if (loading()) {
        <div class="flex items-center justify-center h-48"><div class="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></div></div>
      } @else {
        <div class="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-slate-800 text-left">
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">User</th>
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">Role</th>
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">Orders</th>
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">Joined</th>
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">Status</th>
                <th class="px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800">
              @for (user of filtered(); track user.id) {
                <tr class="hover:bg-slate-800/40 transition-colors">
                  <td class="px-5 py-4">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {{ user.firstName[0] }}{{ user.lastName[0] }}
                      </div>
                      <div>
                        <p class="text-white font-medium">{{ user.firstName }} {{ user.lastName }}</p>
                        <p class="text-slate-500 text-xs">{{ user.email }}</p>
                      </div>
                    </div>
                  </td>
                  <td class="px-5 py-4">
                    <span [class]="user.role === 'Admin' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-slate-700/50 text-slate-400 border-slate-600'" class="border text-xs font-semibold px-2 py-0.5 rounded-full">{{ user.role }}</span>
                  </td>
                  <td class="px-5 py-4 text-slate-400">{{ user.orderCount }}</td>
                  <td class="px-5 py-4 text-slate-400 text-xs">{{ user.createdAt | date:'MMM d, y' }}</td>
                  <td class="px-5 py-4">
                    <span [class]="user.isActive ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : 'bg-red-500/15 text-red-400 border-red-500/30'" class="border text-xs font-semibold px-2 py-0.5 rounded-full">{{ user.isActive ? 'Active' : 'Disabled' }}</span>
                  </td>
                  <td class="px-5 py-4">
                    <div class="flex items-center gap-2">
                      <button (click)="toggleStatus(user)" [title]="user.isActive ? 'Disable user' : 'Enable user'" class="w-8 h-8 bg-slate-800 hover:bg-yellow-600/30 border border-slate-700 hover:border-yellow-500/50 rounded-lg flex items-center justify-center text-slate-400 hover:text-yellow-400 transition-all">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"/></svg>
                      </button>
                      @if (user.role !== 'Admin') {
                        <button (click)="makeAdmin(user)" title="Promote to Admin" class="w-8 h-8 bg-slate-800 hover:bg-amber-600/30 border border-slate-700 hover:border-amber-500/50 rounded-lg flex items-center justify-center text-slate-400 hover:text-amber-400 transition-all">
                          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/></svg>
                        </button>
                      }
                    </div>
                  </td>
                </tr>
              }
              @if (filtered().length === 0) {
                <tr><td colspan="6" class="px-5 py-12 text-center text-slate-500">No users found</td></tr>
              }
            </tbody>
          </table>
        </div>
        <p class="text-slate-500 text-xs text-right">{{ filtered().length }} of {{ users().length }} users</p>
      }
    </div>
  `
})
export class AdminUsersComponent implements OnInit {
  loading = signal(true);
  users = signal<AdminUser[]>([]);
  filtered = signal<AdminUser[]>([]);
  searchTerm = '';
  filterRole = '';
  filters = [{ label: 'All', value: '' }, { label: 'Admins', value: 'Admin' }, { label: 'Customers', value: 'Customer' }];

  constructor(private adminService: AdminService) {}

  ngOnInit() { this.loadUsers(); }

  loadUsers() {
    this.loading.set(true);
    this.adminService.getUsers().subscribe({
      next: (users) => { this.users.set(users); this.applyFilter(); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  applyFilter() {
    let result = this.users();
    if (this.filterRole) result = result.filter(u => u.role === this.filterRole);
    if (this.searchTerm) {
      const q = this.searchTerm.toLowerCase();
      result = result.filter(u => `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(q));
    }
    this.filtered.set(result);
  }

  toggleStatus(user: AdminUser) {
    const action = user.isActive ? 'disable' : 'enable';
    if (!confirm(`${action.charAt(0).toUpperCase() + action.slice(1)} ${user.firstName} ${user.lastName}?`)) return;
    this.adminService.toggleUserStatus(user.id).subscribe({ next: () => this.loadUsers() });
  }

  makeAdmin(user: AdminUser) {
    if (!confirm(`Promote ${user.firstName} ${user.lastName} to Admin?`)) return;
    this.adminService.makeAdmin(user.id).subscribe({ next: () => this.loadUsers() });
  }
}
