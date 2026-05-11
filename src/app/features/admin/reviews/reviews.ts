import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReviewApiService } from '../../../core/services/review-api';
import { Review } from '../../../core/models/review.model';

@Component({
  selector: 'app-admin-reviews',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reviews.html',
  styleUrl: './reviews.css'
})
export class AdminReviews implements OnInit {
  private reviewApi = inject(ReviewApiService);

  reviews  = signal<Review[]>([]);
  loading  = signal(false);
  hotelId  = 0;
  searched = false;

  ngOnInit() {}

  search() {
    if (!this.hotelId) return;
    this.loading.set(true);
    this.searched = true;
    this.reviewApi.getHotelReviews(this.hotelId).subscribe({
      next: (data) => { this.reviews.set(data); this.loading.set(false); },
      error: ()     => this.loading.set(false)
    });
  }

  delete(id: number) {
    if (!confirm('Delete this review permanently?')) return;
    this.reviewApi.deleteReview(id).subscribe({
      next: () => this.reviews.update(list => list.filter(r => r.reviewId !== id))
    });
  }

  stars(n: number): string[] {
    return Array(5).fill('').map((_, i) => i < n ? '★' : '☆');
  }
}
