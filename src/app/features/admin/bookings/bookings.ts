import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BookingApiService } from '../../../core/services/booking-api';
import { Booking } from '../../../core/models/booking.model';

@Component({
  selector: 'app-admin-bookings',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './bookings.html',
  styleUrl: './bookings.css'
})
export class AdminBookings implements OnInit {
  private bookingApi = inject(BookingApiService);

  bookings = signal<Booking[]>([]);
  loading  = signal(true);

  ngOnInit() {
    this.bookingApi.getAllBookings().subscribe({
      next: (data) => { this.bookings.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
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
