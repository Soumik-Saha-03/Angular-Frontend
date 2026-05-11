import { Routes } from '@angular/router';

export const GUEST_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./layout/layout').then(m => m.GuestLayout),
    children: [
      { path: 'dashboard',   loadComponent: () => import('./dashboard/dashboard').then(m => m.GuestDashboard) },
      { path: 'hotels',      loadComponent: () => import('./hotels/hotels').then(m => m.GuestHotels) },
      { path: 'hotels/:id',  loadComponent: () => import('./hotel-detail/hotel-detail').then(m => m.GuestHotelDetail) },
      { path: 'booking',     loadComponent: () => import('./booking/booking').then(m => m.GuestBooking) },
      { path: 'my-bookings', loadComponent: () => import('./my-bookings/my-bookings').then(m => m.GuestMyBookings) },
      { path: 'reviews',     loadComponent: () => import('./reviews/reviews').then(m => m.GuestReviews) },
      { path: 'loyalty',     loadComponent: () => import('./loyalty/loyalty').then(m => m.GuestLoyalty) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  }
];
