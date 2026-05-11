import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth';

export const adminGuard: CanActivateFn = () => {
  const auth   = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) return router.createUrlTree(['/auth/login']);
  if (!auth.isAdmin())    return router.createUrlTree([getDashboard(auth.role())]);

  return true;
};

function getDashboard(role: string | null): string {
  switch (role) {
    case 'ROLE_HOTEL_MANAGER': return '/manager/dashboard';
    case 'ROLE_GUEST':         return '/guest/dashboard';
    default:                   return '/auth/login';
  }
}
