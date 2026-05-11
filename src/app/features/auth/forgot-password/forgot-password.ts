import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css'
})
export class ForgotPassword {
  private auth = inject(AuthService);

  email   = '';
  loading = signal(false);
  success = signal('');
  error   = signal('');

  onSubmit() {
    if (!this.email) { this.error.set('Please enter your email.'); return; }
    this.loading.set(true);
    this.error.set('');
    this.success.set('');

    this.auth.forgotPassword(this.email).subscribe({
      next: () => {
        this.success.set('If that email is registered, a reset link has been sent.');
        this.loading.set(false);
      },
      error: () => {
        this.success.set('If that email is registered, a reset link has been sent.');
        this.loading.set(false);
      }
    });
  }
}
