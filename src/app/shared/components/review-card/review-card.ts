import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Review } from '../../../core/models/review.model';
import { StarRating } from '../star-rating/star-rating';

@Component({
  selector: 'app-review-card',
  standalone: true,
  imports: [CommonModule, StarRating],
  templateUrl: './review-card.html',
  styleUrl: './review-card.css'
})
export class ReviewCard {
  @Input({ required: true }) review!: Review;
}
