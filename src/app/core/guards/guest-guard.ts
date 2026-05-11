import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth';

export const guestGuard: CanActivateFn = () => {
  const auth   = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) return router.createUrlTree(['/auth/login']);
  if (!auth.isGuest())    return router.createUrlTree([getDashboard(auth.role())]);

  return true;
};

function getDashboard(role: string | null): string {
  switch (role) {
    case 'ROLE_ADMIN':         return '/admin/dashboard';
    case 'ROLE_HOTEL_MANAGER': return '/manager/dashboard';
    default:                   return '/auth/login';
  }
}
