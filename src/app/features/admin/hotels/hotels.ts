import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HotelApiService } from '../../../core/services/hotel-api';
import { Hotel } from '../../../core/models/hotel.model';

@Component({
  selector: 'app-admin-hotels',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './hotels.html',
  styleUrl: './hotels.css'
})
export class AdminHotels implements OnInit {
  private hotelApi = inject(HotelApiService);

  // --- State Signals ---
  hotels = signal<Hotel[]>([]);
  loading = signal(true);
  search = '';
  
  // Track which hotel is currently being viewed in the detail modal
  selectedHotel = signal<Hotel | null>(null);

  ngOnInit(): void {
    this.loadHotels();
  }

  // --- Data Fetching ---
  loadHotels(): void {
    this.loading.set(true);
    this.hotelApi.adminSearchHotels().subscribe({
      next: (data) => {
        this.hotels.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onSearch(): void {
    this.loading.set(true);
    this.hotelApi.adminSearchHotels(this.search || undefined).subscribe({
      next: (data) => {
        this.hotels.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  // --- Modal Logic ---
  viewDetails(hotel: Hotel): void {
    this.selectedHotel.set(hotel);
  }

  closeDetails(): void {
    this.selectedHotel.set(null);
  }

  // --- Admin Actions ---
  approve(id: number): void {
    this.hotelApi.approveHotel(id).subscribe({
      next: () => {
        // Update the local list so the UI reflects the approval immediately
        this.hotels.update(list => 
          list.map(h => h.hotelId === id ? { ...h, approval: true } : h)
        );
        
        // If the modal is open for this hotel, update it too
        const current = this.selectedHotel();
        if (current && current.hotelId === id) {
          this.selectedHotel.set({ ...current, approval: true });
        }
      }
    });
  }

  delete(id: number): void {
    if (!confirm('Are you sure you want to delete this hotel permanently? This action cannot be undone.')) {
      return;
    }

    this.hotelApi.adminDeleteHotel(id).subscribe({
      next: () => {
        this.hotels.update(list => list.filter(h => h.hotelId !== id));
        // Close modal if deleting the hotel currently being viewed
        if (this.selectedHotel()?.hotelId === id) {
          this.closeDetails();
        }
      }
    });
  }

  /**
   * Cleans up the image URL string to prevent ERR_INVALID_URL.
   * Handles concatenated Base64 strings and missing headers.
   */
  formatImage(url: string | undefined): string {
    if (!url || url === 'null' || url === 'undefined') {
      return '';
    }

    let cleanUrl = url.trim();

    // 1. If backend sent multiple images joined by commas, take only the first one
    if (cleanUrl.includes(',data:image')) {
      cleanUrl = cleanUrl.split(',data:image')[0];
    }

    // 2. Ensure it starts with the correct data URI scheme
    if (cleanUrl.startsWith('data:image')) {
      return cleanUrl;
    }

    // 3. Fallback: if it's raw Base64, prepend the header
    return `data:image/jpeg;base64,${cleanUrl}`;
  }
}