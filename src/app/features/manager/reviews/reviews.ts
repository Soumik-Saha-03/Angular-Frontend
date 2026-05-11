import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { switchMap } from 'rxjs/operators';
import { HotelApiService } from '../../../core/services/hotel-api';
import { ReviewApiService } from '../../../core/services/review-api';
import { Review } from '../../../core/models/review.model';

@Component({
  selector: 'app-manager-reviews',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reviews.html',
  styleUrl: './reviews.css'
})
export class ManagerReviews implements OnInit {
  private hotelApi  = inject(HotelApiService);
  private reviewApi = inject(ReviewApiService);

  reviews    = signal<Review[]>([]);
  loading    = signal(true);
  noHotel    = signal(false);
  rating     = signal(0);
  replyMode  = signal<number | null>(null);
  replyText  = '';
  saving     = signal(false);
  successMsg = signal('');

  ngOnInit() {
    this.hotelApi.getManagerHotel().pipe(
      switchMap(h => {
        this.reviewApi.getHotelRating(h.hotelId).subscribe(r => this.rating.set(r));
        return this.reviewApi.getHotelReviews(h.hotelId);
      })
    ).subscribe({
      next: (data) => { this.reviews.set(data); this.loading.set(false); },
      error: (err)  => {
        if (err?.status === 404) this.noHotel.set(true);
        this.loading.set(false);
      }
    });
  }

  submitReply(reviewId: number) {
    if (!this.replyText.trim()) return;
    this.saving.set(true);
    this.reviewApi.respondToReview(reviewId, this.replyText).subscribe({
      next: (updated) => {
        this.reviews.update(list => list.map(r => r.reviewId === reviewId ? updated : r));
        this.replyMode.set(null);
        this.replyText = '';
        this.saving.set(false);
        this.successMsg.set('Response submitted.');
        setTimeout(() => this.successMsg.set(''), 3000);
      },
      error: () => this.saving.set(false)
    });
  }

  stars(n: number): string[] {
    return Array(5).fill('').map((_, i) => i < Math.round(n) ? '★' : '☆');
  }
}
