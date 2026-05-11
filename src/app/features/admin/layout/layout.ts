import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/auth/auth';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.html',
  styleUrl: './layout.css'
})
export class AdminLayout {
  auth = inject(AuthService);

  navItems = [
    { path: '/admin/dashboard', label: 'Dashboard',  icon: '📊' },
    { path: '/admin/hotels',    label: 'Hotels',      icon: '🏨' },
    { path: '/admin/users',     label: 'Users',       icon: '👥' },
    { path: '/admin/bookings',  label: 'Bookings',    icon: '📅' },
    { path: '/admin/reviews',   label: 'Reviews',     icon: '⭐' }
  ];

  logout() { this.auth.logout(); }
}
