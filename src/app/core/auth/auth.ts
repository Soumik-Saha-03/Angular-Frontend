import { Injectable, computed, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { JwtResponse, LoginRequest, RegisterRequest, UserRole } from '../models/user.model';

const STORAGE_KEY = 'shbs_user';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private http   = inject(HttpClient);
  private router = inject(Router);
  private BASE   = `${environment.apiUrl}/api/auth`;

  private _currentUser = signal<JwtResponse | null>(this.loadFromStorage());

  readonly currentUser = this._currentUser.asReadonly();
  readonly isLoggedIn  = computed(() => !!this._currentUser());
  readonly role        = computed(() => this._currentUser()?.role ?? null);
  readonly userId      = computed(() => this._currentUser()?.id ?? null);
  readonly token       = computed(() => this._currentUser()?.token ?? null);
  readonly userName    = computed(() => this._currentUser()?.name ?? null);
  readonly userEmail   = computed(() => this._currentUser()?.email ?? null);

  login(req: LoginRequest): Observable<JwtResponse> {
    return this.http.post<JwtResponse>(`${this.BASE}/login`, req).pipe(
      tap((res: JwtResponse) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(res));
        this._currentUser.set(res);
        this.redirectAfterLogin(res.role);
      })
    );
  }

  register(req: RegisterRequest): Observable<string> {
    return this.http.post(`${this.BASE}/register`, req, { responseType: 'text' });
  }

  forgotPassword(email: string): Observable<string> {
    return this.http.post(`${this.BASE}/forgot-password`, { email }, { responseType: 'text' });
  }

  resetPassword(token: string, newPassword: string): Observable<string> {
    return this.http.post(`${this.BASE}/reset-password`, { token, newPassword }, { responseType: 'text' });
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this._currentUser.set(null);
    this.router.navigate(['/auth/login']);
  }

  isAdmin(): boolean   { return this.role() === 'ROLE_ADMIN'; }
  isGuest(): boolean   { return this.role() === 'ROLE_GUEST'; }
  isManager(): boolean { return this.role() === 'ROLE_HOTEL_MANAGER'; }
  getToken(): string | null { return this.token(); }

  private loadFromStorage(): JwtResponse | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as JwtResponse) : null;
    } catch {
      return null;
    }
  }

  private redirectAfterLogin(role: UserRole): void {
    const map: Record<UserRole, string> = {
      'ROLE_ADMIN':         '/admin/dashboard',
      'ROLE_HOTEL_MANAGER': '/manager/dashboard',
      'ROLE_GUEST':         '/guest/dashboard',
    };
    this.router.navigate([map[role] ?? '/auth/login']);
  }
}
