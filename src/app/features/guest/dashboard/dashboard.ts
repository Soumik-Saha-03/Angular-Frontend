import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../../core/auth/auth';
import { BookingApiService } from '../../../core/services/booking-api';
import { LoyaltyApiService } from '../../../core/services/loyalty-api';
import { Booking } from '../../../core/models/booking.model';

@Component({
  selector: 'app-guest-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class GuestDashboard implements OnInit {
  auth         = inject(AuthService);
  bookingApi   = inject(BookingApiService);
  loyaltyApi   = inject(LoyaltyApiService);

  bookings      = signal<Booking[]>([]);
  loyaltyPoints = signal<string>('0');
  loading       = signal(true);

  ngOnInit() {
    forkJoin({
      bookings: this.bookingApi.getMyBookings(),
      loyalty:  this.loyaltyApi.getBalance()
    }).subscribe({
      next: ({ bookings, loyalty }) => {
        this.bookings.set(bookings);
        this.loyaltyPoints.set(loyalty);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  get recentBookings(): Booking[] {
    return this.bookings().slice(0, 3);
  }

  get activeCount(): number {
    return this.bookings().filter(b => b.status === 'CONFIRMED' || b.status === 'CHECKED_IN').length;
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      CONFIRMED: 'confirmed', CHECKED_IN: 'checkin',
      CHECKED_OUT: 'checkout', CANCELLED: 'cancelled',
      REVIEWED: 'reviewed', NOT_REVIEWED: 'not-reviewed'
    };
    return map[status] ?? '';
  }
}
