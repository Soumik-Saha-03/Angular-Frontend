import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { HotelApiService } from '../../../core/services/hotel-api';
import { AuthApiService } from '../../../core/services/auth-api';
import { BookingApiService } from '../../../core/services/booking-api';
import { Hotel } from '../../../core/models/hotel.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class AdminDashboard implements OnInit {
  private hotelApi   = inject(HotelApiService);
  private authApi    = inject(AuthApiService);
  private bookingApi = inject(BookingApiService);

  loading       = signal(true);
  totalUsers    = signal(0);
  totalHotels   = signal(0);
  approvedHotels = signal(0);
  pendingHotels  = signal(0);
  totalBookings  = signal(0);
  pendingList    = signal<Hotel[]>([]);

  ngOnInit() {
    forkJoin({
      users:    this.authApi.getAllUsers(),
      hotels:   this.hotelApi.adminSearchHotels(),
      bookings: this.bookingApi.getAllBookings()
    }).subscribe({
      next: ({ users, hotels, bookings }) => {
        const pending  = hotels.filter((h: Hotel) => !h.approval);
        const approved = hotels.filter((h: Hotel) => h.approval);
        this.totalUsers.set(users.length);
        this.totalHotels.set(hotels.length);
        this.approvedHotels.set(approved.length);
        this.pendingHotels.set(pending.length);
        this.totalBookings.set(bookings.length);
        this.pendingList.set(pending);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  approve(id: number) {
    this.hotelApi.approveHotel(id).subscribe(() => {
      this.pendingList.update(list => list.filter(h => h.hotelId !== id));
      this.pendingHotels.update(n => n - 1);
      this.approvedHotels.update(n => n + 1);
    });
  }

  deleteHotel(id: number) {
    if (!confirm('Delete this hotel?')) return;
    this.hotelApi.adminDeleteHotel(id).subscribe(() => {
      this.pendingList.update(list => list.filter(h => h.hotelId !== id));
      this.pendingHotels.update(n => n - 1);
      this.totalHotels.update(n => n - 1);
    });
  }
}
