export type UserRole = 'ROLE_ADMIN' | 'ROLE_HOTEL_MANAGER' | 'ROLE_GUEST';

export interface User {
  userId: number;
  name: string;
  email: string;
  role: UserRole;
  contactNumber: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  contactNumber: string;
}

export interface JwtResponse {
  token: string;
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}
