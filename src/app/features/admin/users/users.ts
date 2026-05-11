import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthApiService } from '../../../core/services/auth-api';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users.html',
  styleUrl: './users.css'
})
export class AdminUsers implements OnInit {
  private authApi = inject(AuthApiService);

  users   = signal<User[]>([]);
  loading = signal(true);
  search  = '';

  ngOnInit() { this.loadUsers(); }

  loadUsers() {
    this.loading.set(true);
    this.authApi.getAllUsers().subscribe({
      next: (data) => { this.users.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  onSearch() {
    if (!this.search.trim()) { this.loadUsers(); return; }
    this.loading.set(true);
    this.authApi.searchUsers(this.search).subscribe({
      next: (data) => { this.users.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  deleteUser(id: number) {
    if (!confirm('Delete this user permanently?')) return;
    this.authApi.deleteUser(id).subscribe(() =>
      this.users.update(list => list.filter(u => u.userId !== id))
    );
  }

  roleLabel(role: string): string {
    const map: Record<string, string> = {
      'ROLE_ADMIN': 'Admin',
      'ROLE_HOTEL_MANAGER': 'Manager',
      'ROLE_GUEST': 'Guest'
    };
    return map[role] ?? role;
  }
}
