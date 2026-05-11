import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { User, RegisterRequest } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthApiService {

  private http = inject(HttpClient);
  private BASE = `${environment.apiUrl}/api/auth`;

  getProfile() {
    return this.http.get<User>(`${this.BASE}/profile`);
  }

  updateProfile(req: RegisterRequest) {
    return this.http.put<User>(`${this.BASE}/profile`, req);
  }

  getAllUsers() {
    return this.http.get<User[]>(`${this.BASE}/users`);
  }

  getUserById(id: number) {
    return this.http.get<User>(`${this.BASE}/users/${id}`);
  }

  deleteUser(id: number) {
    return this.http.delete<string>(`${this.BASE}/users/${id}`);
  }

  searchUsers(keyword: string) {
    return this.http.get<User[]>(`${this.BASE}/users/search`, {
      params: { keyword }
    });
  }
}
