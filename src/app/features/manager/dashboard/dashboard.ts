import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { HotelApiService } from '../../../core/services/hotel-api';
import { BookingApiService } from '../../../core/services/booking-api';
import { ReviewApiService } from '../../../core/services/review-api';
import { Hotel } from '../../../core/models/hotel.model';
import { Booking } from '../../../core/models/booking.model';

@Component({
  selector: 'app-manager-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class ManagerDashboard implements OnInit {
  private hotelApi   = inject(HotelApiService);
  private bookingApi = inject(BookingApiService);
  private reviewApi  = inject(ReviewApiService);

  hotel         = signal<Hotel | null>(null);
  bookings      = signal<Booking[]>([]);
  reviewCount   = signal(0);
  rating        = signal(0);
  loading       = signal(true);
  noHotel       = signal(false);

  ngOnInit() {
    this.hotelApi.getManagerHotel().pipe(
      switchMap(hotel => {
        this.hotel.set(hotel);
        return forkJoin({
          bookings: this.bookingApi.getHotelBookings(hotel.hotelId),
          reviews:  this.reviewApi.getHotelReviews(hotel.hotelId),
          rating:   this.reviewApi.getHotelRating(hotel.hotelId)
        });
      })
    ).subscribe({
      next: ({ bookings, reviews, rating }) => {
        this.bookings.set(bookings);
        this.reviewCount.set(reviews.length);
        this.rating.set(rating);
        this.loading.set(false);
      },
      error: (err) => {
        if (err?.status === 404) this.noHotel.set(true);
        this.loading.set(false);
      }
    });
  }

  get checkedIn(): number  { return this.bookings().filter(b => b.status === 'CHECKED_IN').length; }
  get confirmed(): number  { return this.bookings().filter(b => b.status === 'CONFIRMED').length; }
  get recentBookings(): Booking[] { return this.bookings().slice(0, 5); }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      CONFIRMED: 'confirmed', CHECKED_IN: 'checkin',
      CHECKED_OUT: 'checkout', CANCELLED: 'cancelled',
      REVIEWED: 'reviewed', NOT_REVIEWED: 'not-reviewed'
    };
    return map[status] ?? '';
  }
}
