import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { BookingApiService } from '../../../core/services/booking-api';
import { AuthService } from '../../../core/auth/auth';
import { Booking } from '../../../core/models/booking.model';

@Component({
  selector: 'app-guest-my-bookings',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './my-bookings.html',
  styleUrl: './my-bookings.css'
})
export class GuestMyBookings implements OnInit {
  private bookingApi = inject(BookingApiService);
  private router     = inject(Router);
  auth               = inject(AuthService);

  bookings = signal<Booking[]>([]);
  loading  = signal(true);

  ngOnInit() {
    this.bookingApi.getMyBookings().subscribe({
      next: (data) => { this.bookings.set(data); this.loading.set(false); },
      error: ()     => this.loading.set(false)
    });
  }

  cancel(id: number) {
    if (!confirm('Cancel this booking?')) return;
    this.bookingApi.cancelBooking(id).subscribe({
      next: () => this.bookings.update(list =>
        list.map(b => b.bookingId === id ? { ...b, status: 'CANCELLED' } : b)
      )
    });
  }

  writeReview(b: Booking) {
    this.router.navigate(['/guest/reviews'], {
      queryParams: { bookingId: b.bookingId, hotelId: b.hotelId }
    });
  }

  canCancel(b: Booking): boolean  { return b.status === 'CONFIRMED'; }
  canReview(b: Booking): boolean  { return b.status === 'NOT_REVIEWED' || b.status === 'CHECKED_OUT'; }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      CONFIRMED: 'confirmed', CHECKED_IN: 'checkin',
      CHECKED_OUT: 'checkout', CANCELLED: 'cancelled',
      REVIEWED: 'reviewed', NOT_REVIEWED: 'not-reviewed'
    };
    return map[status] ?? '';
  }
}
