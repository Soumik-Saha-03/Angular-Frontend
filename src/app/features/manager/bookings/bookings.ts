import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { switchMap } from 'rxjs/operators';
import { HotelApiService } from '../../../core/services/hotel-api';
import { BookingApiService } from '../../../core/services/booking-api';
import { Booking } from '../../../core/models/booking.model';

@Component({
  selector: 'app-manager-bookings',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './bookings.html',
  styleUrl: './bookings.css'
})
export class ManagerBookings implements OnInit {
  private hotelApi   = inject(HotelApiService);
  private bookingApi = inject(BookingApiService);

  bookings      = signal<Booking[]>([]);
  loading       = signal(true);
  noHotel       = signal(false);
  hotelApproved = signal(false);
  actionMsg     = signal('');

  ngOnInit() {
    this.hotelApi.getManagerHotel().pipe(
      switchMap(h => {
        this.hotelApproved.set(h.approval);
        if (!h.approval) { this.loading.set(false); return []; }
        return this.bookingApi.getHotelBookings(h.hotelId);
      })
    ).subscribe({
      next: (data) => { this.bookings.set(data); this.loading.set(false); },
      error: (err)  => {
        if (err?.status === 404) this.noHotel.set(true);
        this.loading.set(false);
      }
    });
  }

  checkIn(id: number) {
    this.bookingApi.checkIn(id).subscribe({
      next: () => {
        this.bookings.update(list => list.map(b => b.bookingId === id ? { ...b, status: 'CHECKED_IN' } : b));
        this.showMsg('Guest checked in successfully.');
      }
    });
  }

  checkOut(id: number) {
    this.bookingApi.checkOut(id).subscribe({
      next: () => {
        this.bookings.update(list => list.map(b => b.bookingId === id ? { ...b, status: 'NOT_REVIEWED' } : b));
        this.showMsg('Guest checked out successfully.');
      }
    });
  }

  cancel(id: number) {
    if (!confirm('Cancel this booking?')) return;
    this.bookingApi.cancelBooking(id).subscribe({
      next: () => {
        this.bookings.update(list => list.map(b => b.bookingId === id ? { ...b, status: 'CANCELLED' } : b));
        this.showMsg('Booking cancelled.');
      }
    });
  }

  private showMsg(msg: string) {
    this.actionMsg.set(msg);
    setTimeout(() => this.actionMsg.set(''), 3000);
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
