import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HotelApiService } from '../../../core/services/hotel-api';
import { Hotel } from '../../../core/models/hotel.model';

@Component({
  selector: 'app-guest-hotels',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './hotels.html',
  styleUrl: './hotels.css'
})
export class GuestHotels implements OnInit {
  private hotelApi = inject(HotelApiService);

  hotels  = signal<Hotel[]>([]);
  loading = signal(true);
  name     = '';
  location = '';

  ngOnInit() {
    this.loadHotels();
  }

  loadHotels() {
    this.loading.set(true);
    this.hotelApi.getApprovedHotels().subscribe({
      next: (data) => { this.hotels.set(data.filter(h => h.approval)); this.loading.set(false); },
      error: ()     => this.loading.set(false)
    });
  }

  search() {
    this.loading.set(true);
    this.hotelApi.searchHotels(this.name || undefined, this.location || undefined).subscribe({
      next: (data) => { this.hotels.set(data.filter(h => h.approval)); this.loading.set(false); },
      error: ()     => this.loading.set(false)
    });
  }

  reset() {
    this.name = '';
    this.location = '';
    this.loadHotels();
  }

  stars(rating: number): string[] {
    return Array(5).fill('').map((_, i) => i < Math.round(rating) ? '★' : '☆');
  }
}
