import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth';

export const managerGuard: CanActivateFn = () => {
  const auth   = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn())  return router.createUrlTree(['/auth/login']);
  if (!auth.isManager())   return router.createUrlTree([getDashboard(auth.role())]);

  return true;
};

function getDashboard(role: string | null): string {
  switch (role) {
    case 'ROLE_ADMIN': return '/admin/dashboard';
    case 'ROLE_GUEST': return '/guest/dashboard';
    default:           return '/auth/login';
  }
}
