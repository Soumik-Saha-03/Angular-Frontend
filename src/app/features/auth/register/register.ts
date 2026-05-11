import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth';
import { UserRole } from '../../../core/models/user.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  private auth   = inject(AuthService);
  private router = inject(Router);

  name          = '';
  email         = '';
  password      = '';
  role: UserRole = 'ROLE_GUEST';
  contactNumber = '';
  loading       = signal(false);
  error         = signal('');
  success       = signal('');

  roles = [
    { value: 'ROLE_GUEST',         label: 'Guest' },
    { value: 'ROLE_HOTEL_MANAGER', label: 'Hotel Manager' }
  ];

  // Must match backend's @Pattern exactly
  private readonly PASSWORD_REGEX =
    /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  private readonly PHONE_REGEX = /^[6-9]\d{9}$/;

  private validate(): string | null {
    if (!this.name.trim() || this.name.trim().length < 2)
      return 'Name must be at least 2 characters.';
    if (!this.email.trim() || !this.email.includes('@'))
      return 'Please enter a valid email address.';
    if (!this.PASSWORD_REGEX.test(this.password))
      return 'Password must be at least 8 characters and include an uppercase letter, a lowercase letter, a digit, and a special character (@$!%*?&).';
    if (!this.PHONE_REGEX.test(this.contactNumber))
      return 'Contact number must be a 10-digit Indian mobile number starting with 6, 7, 8, or 9.';
    return null;
  }

  onSubmit() {
    this.error.set('');
    this.success.set('');

    const validationError = this.validate();
    if (validationError) {
      this.error.set(validationError);
      return;
    }

    this.loading.set(true);
    this.auth.register({
      name: this.name.trim(),
      email: this.email.trim(),
      password: this.password,
      role: this.role,
      contactNumber: this.contactNumber
    }).subscribe({
      next: () => {
        this.success.set('Registration successful! Please login.');
        this.loading.set(false);
        setTimeout(() => this.router.navigate(['/auth/login']), 1500);
      },
      error: (err) => {
        this.error.set(err.message ?? 'Registration failed.');
        this.loading.set(false);
      }
    });
  }
}
