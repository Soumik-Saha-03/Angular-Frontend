import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { HotelApiService } from '../../../core/services/hotel-api';
import { ReviewApiService } from '../../../core/services/review-api';
import { RoomApiService } from '../../../core/services/room-api';
import { Hotel } from '../../../core/models/hotel.model';
import { Room } from '../../../core/models/room.model';
import { Review } from '../../../core/models/review.model';

@Component({
  selector: 'app-guest-hotel-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './hotel-detail.html',
  styleUrl: './hotel-detail.css'
})
export class GuestHotelDetail implements OnInit {
  private route     = inject(ActivatedRoute);
  private router    = inject(Router);
  private hotelApi  = inject(HotelApiService);
  private roomApi   = inject(RoomApiService);
  private reviewApi = inject(ReviewApiService);

  hotel    = signal<Hotel | null>(null);
  rooms    = signal<Room[]>([]);
  reviews  = signal<Review[]>([]);
  rating   = signal<number>(0);
  loading  = signal(true);

  checkIn  = '';
  checkOut = '';

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.hotelApi.getHotelById(id).subscribe({
      next: (h) => {
        if (!h.approval) {
          // Hotel not approved — guests cannot view or book it
          this.router.navigate(['/guest/hotels']);
          return;
        }
        this.hotel.set(h);
        this.roomApi.getRoomsByHotel(id).subscribe(rooms => this.rooms.set(rooms));
        this.reviewApi.getHotelReviews(id).subscribe(reviews => this.reviews.set(reviews));
        this.reviewApi.getHotelRating(id).subscribe(r => this.rating.set(r));
        this.loading.set(false);
      },
      error: () => this.router.navigate(['/guest/hotels'])
    });
  }
  formatImage(base64String: string): string {
  if (!base64String) return '';
  // If the string already has a header, return as is
  if (base64String.startsWith('data:image')) return base64String;
  
  // Otherwise, add a default header (works for most formats)
  return `data:image/jpeg;base64,${base64String}`;
}
  bookRoom(room: Room) {
    const hotel = this.hotel();
    if (!hotel) return;
    this.router.navigate(['/guest/booking'], {
      queryParams: {
        roomId:   room.roomId,
        hotelId:  hotel.hotelId,
        amount:   room.price,
        checkIn:  this.checkIn  || '',
        checkOut: this.checkOut || ''
      }
    });
  }

  stars(n: number): string[] {
    return Array(5).fill('').map((_, i) => i < Math.round(n) ? '★' : '☆');
  }
}
