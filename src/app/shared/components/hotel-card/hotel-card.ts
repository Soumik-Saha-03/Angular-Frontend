import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Hotel } from '../../../core/models/hotel.model';
import { StarRating } from '../star-rating/star-rating';

@Component({
  selector: 'app-hotel-card',
  standalone: true,
  imports: [CommonModule, RouterModule, StarRating],
  templateUrl: './hotel-card.html',
  styleUrl: './hotel-card.css'
})
export class HotelCard {
  @Input({ required: true }) hotel!: Hotel;
  /** Emit hotelId when the "View Rooms" button is clicked (optional — parent can also use routerLink). */
  @Output() viewDetails = new EventEmitter<number>();
}
