import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Review, ReviewRequest } from '../models/review.model';

@Injectable({ providedIn: 'root' })
export class ReviewApiService {

  private http = inject(HttpClient);
  private BASE = `${environment.apiUrl}/api/reviews`;

  // ── Guest ───────────────────────────────────────────────────
  submitReview(req: ReviewRequest) {
    return this.http.post<Review>(`${this.BASE}/`, req);
  }

  getMyReviews() {
    return this.http.get<Review[]>(`${this.BASE}/user`);
  }

  // ── Guest + Manager + Admin ─────────────────────────────────
  getHotelReviews(hotelId: number) {
    return this.http.get<Review[]>(`${this.BASE}/hotel/${hotelId}`);
  }

  getHotelRating(hotelId: number) {
    return this.http.get<number>(`${this.BASE}/hotel/${hotelId}/rating`);
  }

  // ── Manager ─────────────────────────────────────────────────
  respondToReview(reviewId: number, managerResponse: string) {
    return this.http.patch<Review>(
      `${this.BASE}/${reviewId}/respond`,
      { managerResponse }
    );
  }

  // ── Admin ───────────────────────────────────────────────────
  deleteReview(reviewId: number) {
    return this.http.delete(`${this.BASE}/${reviewId}/remove`);
  }
}
