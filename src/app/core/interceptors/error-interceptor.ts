import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const auth   = inject(AuthService);

  return next(req).pipe(
    catchError(err => {
      // Log full error details to browser console for debugging
      console.error(`[HTTP ${err.status}] ${req.method} ${req.url}`, err.error);

      if (err.status === 401) {
        // Token expired or missing — force re-login
        auth.logout();
        router.navigate(['/auth/login']);
      }
      // 403 is NOT redirected — could be a business rule (e.g. hotel not approved)
      // The error message will be shown inline in the component

      // Backend returns { message: string } for general errors
      // and { messages: { field: errorMsg } } for validation errors (400)
      let message = 'An error occurred';

      if (err.error?.messages && typeof err.error.messages === 'object') {
        // Validation error — join all field messages
        message = Object.values(err.error.messages as Record<string, string>).join(' | ');
      } else if (err.status === 400 && err.error?.message) {
        message = err.error.message;
      } else if (err.status === 404 && err.error?.message) {
        message = err.error.message;
      } else if (err.status === 409 && err.error?.message) {
        message = err.error.message;
      } else if (err.status === 403) {
        message = err.error?.message ?? 'You do not have permission to perform this action.';
      } else if (err.status === 500) {
        // Don't surface raw Spring 500 messages — show something actionable
        message = err.error?.message?.toLowerCase().includes('unexpected')
          ? 'Something went wrong on the server. Please try again.'
          : (err.error?.message ?? 'Server error. Please check if the backend is running.');
      } else if (err.status === 0) {
        message = 'Cannot reach the server. Please check your connection.';
      } else {
        message = err.error?.message ?? err.message ?? 'An error occurred.';
      }

      return throwError(() => new Error(message));
    })
  );
};
