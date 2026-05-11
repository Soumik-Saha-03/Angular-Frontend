import { Routes } from '@angular/router';

export const MANAGER_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./layout/layout').then(m => m.ManagerLayout),
    children: [
      { path: 'dashboard',     loadComponent: () => import('./dashboard/dashboard').then(m => m.ManagerDashboard) },
      { path: 'hotel-profile', loadComponent: () => import('./hotel-profile/hotel-profile').then(m => m.ManagerHotelProfile) },
      { path: 'rooms',         loadComponent: () => import('./rooms/rooms').then(m => m.ManagerRooms) },
      { path: 'bookings',      loadComponent: () => import('./bookings/bookings').then(m => m.ManagerBookings) },
      { path: 'reviews',       loadComponent: () => import('./reviews/reviews').then(m => m.ManagerReviews) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  }
];
