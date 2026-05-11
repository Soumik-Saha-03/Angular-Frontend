import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/auth/auth';

@Component({
  selector: 'app-manager-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './layout.html',
  styleUrl: './layout.css'
})
export class ManagerLayout {
  auth = inject(AuthService);

  navItems = [
    { path: '/manager/dashboard',     icon: '📊', label: 'Dashboard'    },
    { path: '/manager/hotel-profile', icon: '🏨', label: 'My Hotel'     },
    { path: '/manager/rooms',         icon: '🛏', label: 'Rooms'        },
    { path: '/manager/bookings',      icon: '📋', label: 'Bookings'     },
    { path: '/manager/reviews',       icon: '⭐', label: 'Reviews'      }
  ];

  logout() {
    this.auth.logout();
  }
}
