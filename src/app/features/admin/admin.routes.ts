import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./layout/layout').then(m => m.AdminLayout),
    children: [
      { path: 'dashboard', loadComponent: () => import('./dashboard/dashboard').then(m => m.AdminDashboard) },
      { path: 'hotels',    loadComponent: () => import('./hotels/hotels').then(m => m.AdminHotels) },
      { path: 'users',     loadComponent: () => import('./users/users').then(m => m.AdminUsers) },
      { path: 'bookings',  loadComponent: () => import('./bookings/bookings').then(m => m.AdminBookings) },
      { path: 'reviews',   loadComponent: () => import('./reviews/reviews').then(m => m.AdminReviews) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  }
];
