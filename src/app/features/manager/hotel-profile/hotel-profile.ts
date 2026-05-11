import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HotelApiService } from '../../../core/services/hotel-api';
import { ImageUploadService } from '../../../core/services/image-upload.service';
import { Hotel, HotelRequest } from '../../../core/models/hotel.model';

@Component({
  selector: 'app-manager-hotel-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './hotel-profile.html',
  styleUrl: './hotel-profile.css'
})
export class ManagerHotelProfile implements OnInit {
  // Injecting services using the modern inject() pattern
  private hotelApi = inject(HotelApiService);
  private imageUpload = inject(ImageUploadService);

  // Using Angular Signals for efficient state management
  hotel = signal<Hotel | null>(null);
  loading = signal(true);
  saving = signal(false);
  noHotel = signal(false);
  editMode = signal(false);
  successMsg = signal('');
  errorMsg = signal('');

  // Form object following the HotelRequest interface
  form: HotelRequest = { name: '', location: '', amenities: '', imageUrl: '' };

  ngOnInit(): void {
    // Fetches existing hotel data for the manager on initialization
    this.hotelApi.getManagerHotel().subscribe({
      next: (h: Hotel) => {
        this.hotel.set(h);
        this.form = { 
          name: h.name, 
          location: h.location, 
          amenities: h.amenities, 
          imageUrl: h.imageUrl 
        };
        this.loading.set(false);
      },
      error: () => {
        // Sets state to show creation form if no hotel is found
        this.noHotel.set(true);
        this.loading.set(false);
      }
    });
  }
  getSafeUrl(url: string | undefined): string {
  if (!url) return 'assets/placeholder-room.jpg'; // Path to a default image
  
  // If the string contains multiple data headers, split and take the first valid one
  if (url.includes(',data:image')) {
    return url.split(',data:image')[0];
  }
  return url;
}
  // ── File selection (Single Image) ──────────────────────────────
  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0]; // Strictly takes the first file to avoid concatenation issues
    if (!file) return;

    // Validation for supported image formats
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) {
      this.errorMsg.set('Only JPG, PNG, WEBP or GIF allowed.');
      return;
    }
    
    // File size limit validation (5MB)
    if (file.size > 5 * 1024 * 1024) {
      this.errorMsg.set('Image must be smaller than 5 MB.');
      return;
    }

    // Converts the file to a Data URL (Base64) for single-string storage
    this.imageUpload.toDataUrl(file).subscribe((dataUrl: string) => {
      this.form.imageUrl = dataUrl;
      this.errorMsg.set('');
    });

    input.value = ''; // Reset input to allow re-selection of the same file
  }

  // ── Create hotel ───────────────────────────────────────────────
  create(): void {
    if (!this.form.name.trim() || !this.form.location.trim()) {
      this.errorMsg.set('Name and location are required.');
      return;
    }
    this.errorMsg.set('');
    this.saving.set(true);

    this.hotelApi.createHotel(this.buildPayload()).subscribe({
      next: (h: Hotel) => {
        this.hotel.set(h);
        this.noHotel.set(false);
        this.saving.set(false);
        this.successMsg.set('Hotel created! Pending admin approval.');
      },
      error: (e: Error) => {
        this.errorMsg.set(this.friendlyError(e, 'create hotel'));
        this.saving.set(false);
      }
    });
  }

  // ── Save edits ─────────────────────────────────────────────────
  save(): void {
    const h = this.hotel();
    if (!h) return;
    this.saving.set(true);
    this.successMsg.set('');
    this.errorMsg.set('');

    this.hotelApi.updateHotel(h.hotelId, this.buildPayload()).subscribe({
      next: (updated: Hotel) => {
        this.hotel.set(updated);
        this.editMode.set(false);
        this.saving.set(false);
        this.successMsg.set('Hotel profile updated successfully!');
      },
      error: (e: Error) => {
        this.errorMsg.set(this.friendlyError(e, 'update hotel'));
        this.saving.set(false);
      }
    });
  }

  private friendlyError(e: Error, action: string): string {
    const msg = e?.message ?? '';
    if (!msg || msg.toLowerCase().includes('unexpected') || msg.toLowerCase().includes('internal')) {
      return `Failed to ${action}. Please check the backend server and try again.`;
    }
    return msg;
  }

  // Helper to ensure payload is clean before sending to the backend
  private buildPayload(): HotelRequest {
    return {
      name: this.form.name.trim(),
      location: this.form.location.trim(),
      amenities: this.form.amenities?.trim() || undefined,
      imageUrl: this.form.imageUrl?.trim() || undefined // Sends the clean Base64 string
    };
  }

  cancelEdit(): void {
    const h = this.hotel();
    if (h) {
      this.form = { 
        name: h.name, 
        location: h.location, 
        amenities: h.amenities, 
        imageUrl: h.imageUrl 
      };
    }
    this.editMode.set(false);
  }

  deleteHotel(): void {
    if (!confirm('Delete your hotel? This will cancel all future bookings.')) return;
    this.hotelApi.deleteOwnHotel().subscribe({
      next: () => {
        this.hotel.set(null);
        this.noHotel.set(true);
        this.form = { name: '', location: '', amenities: '', imageUrl: '' };
      }
    });
  }
}