import { Routes } from '@angular/router';
import { adminGuard }   from './core/guards/admin-guard';
import { guestGuard }   from './core/guards/guest-guard';
import { managerGuard } from './core/guards/manager-guard';

export const routes: Routes = [

  { path: '', redirectTo: '/auth/login', pathMatch: 'full' },

  // ── Public Auth ──────────────────────────────────────────────
  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES)
  },

  // ── Admin (ROLE_ADMIN only) ───────────────────────────────────
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () =>
      import('./features/admin/admin.routes').then(m => m.ADMIN_ROUTES)
  },

  // ── Guest (ROLE_GUEST only) ───────────────────────────────────
  {
    path: 'guest',
    canActivate: [guestGuard],
    loadChildren: () =>
      import('./features/guest/guest.routes').then(m => m.GUEST_ROUTES)
  },

  // ── Manager (ROLE_HOTEL_MANAGER only) ─────────────────────────
  {
    path: 'manager',
    canActivate: [managerGuard],
    loadChildren: () =>
      import('./features/manager/manager.routes').then(m => m.MANAGER_ROUTES)
  },

  // ── 404 ───────────────────────────────────────────────────────
  {
    path: '**',
    loadComponent: () =>
      import('./shared/components/page-not-found/page-not-found')
        .then(m => m.PageNotFoundComponent)
  }
];
