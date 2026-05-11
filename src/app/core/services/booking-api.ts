import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import {
  Booking,
  RazorpayOrderRequest,
  RazorpayOrderResponse,
  RazorpayConfirmRequest
} from '../models/booking.model';

@Injectable({ providedIn: 'root' })
export class BookingApiService {

  private http = inject(HttpClient);
  private BASE = `${environment.apiUrl}/api/bookings`;

  // ── Guest ───────────────────────────────────────────────────
  createOrder(req: RazorpayOrderRequest) {
    return this.http.post<RazorpayOrderResponse>(`${this.BASE}/create-order`, req);
  }

  confirmBooking(req: RazorpayConfirmRequest) {
    return this.http.post<Booking>(`${this.BASE}/confirm`, req);
  }

  getMyBookings() {
    return this.http.get<Booking[]>(`${this.BASE}/user`);
  }

  getCheckedOutBookings(userId: number) {
    return this.http.get(`${this.BASE}/status/${userId}`);
  }

  cancelBooking(id: number) {
    return this.http.patch<string>(`${this.BASE}/cancel/${id}`, {});
  }

  // ── Manager ─────────────────────────────────────────────────
  getHotelBookings(hotelId: number) {
    return this.http.get<Booking[]>(`${this.BASE}/hotel/${hotelId}`);
  }

  checkIn(id: number) {
    return this.http.patch<string>(`${this.BASE}/checked-in/${id}`, {});
  }

  checkOut(id: number) {
    return this.http.patch<string>(`${this.BASE}/checked-out/${id}`, {});
  }

  cancelFutureBookings(hotelId: number) {
    return this.http.patch(`${this.BASE}/hotel/cancel-future/${hotelId}`, {});
  }

  // ── Admin ───────────────────────────────────────────────────
  getAllBookings() {
    return this.http.get<Booking[]>(this.BASE);
  }

  getBookingById(id: number) {
    return this.http.get<Booking>(`${this.BASE}/get/${id}`);
  }
}
