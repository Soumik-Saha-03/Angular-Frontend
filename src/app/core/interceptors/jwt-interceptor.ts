import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../auth/auth';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const auth  = inject(AuthService);
  const token = auth.getToken();

  // Don't attach auth headers to third-party services (e.g. ImgBB)
  const isExternal = req.url.startsWith('http') && !req.url.includes('localhost');
  if (isExternal) return next(req);

  if (token) {
    const userId = auth.userId();
    const role   = auth.role();

    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
        ...(userId != null && { 'X-User-Id':   String(userId) }),
        ...(role   != null && { 'X-User-Role':  role })
      }
    });
  }

  return next(req);
};
