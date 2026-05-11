import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ReviewApiService } from '../../../core/services/review-api';
import { AuthService } from '../../../core/auth/auth';
import { Review, ReviewRequest } from '../../../core/models/review.model';

@Component({
  selector: 'app-guest-reviews',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reviews.html',
  styleUrl: './reviews.css'
})
export class GuestReviews implements OnInit {
  private reviewApi = inject(ReviewApiService);
  auth              = inject(AuthService);
  private route     = inject(ActivatedRoute);

  reviews   = signal<Review[]>([]);
  loading   = signal(true);
  submitted = signal(false);
  errorMsg  = signal('');

  // New review form (shown when navigated with bookingId+hotelId)
  bookingId = 0;
  hotelId   = 0;
  rating    = 5;
  comment   = '';
  showForm  = false;

  ngOnInit() {
    const p = this.route.snapshot.queryParamMap;
    this.bookingId = Number(p.get('bookingId')) || 0;
    this.hotelId   = Number(p.get('hotelId'))   || 0;
    this.showForm  = !!(this.bookingId && this.hotelId);

    this.reviewApi.getMyReviews().subscribe({
      next: (data) => { this.reviews.set(data); this.loading.set(false); },
      error: ()     => this.loading.set(false)
    });
  }

  submitReview() {
    if (!this.rating) { this.errorMsg.set('Please select a rating.'); return; }
    this.errorMsg.set('');
    const req: ReviewRequest = {
      userId:    this.auth.userId()!,
      hotelId:   this.hotelId,
      rating:    this.rating,
      comment:   this.comment,
      bookingId: this.bookingId
    };
    this.reviewApi.submitReview(req).subscribe({
      next: (r) => {
        this.reviews.update(list => [r, ...list]);
        this.submitted.set(true);
        this.showForm = false;
      },
      error: (e) => this.errorMsg.set(e?.error?.message || 'Failed to submit review.')
    });
  }

  stars(n: number): string[] {
    return Array(5).fill('').map((_, i) => i < n ? '★' : '☆');
  }

  setRating(n: number) { this.rating = n; }
}
