import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HotelApiService } from '../../../core/services/hotel-api';
import { RoomApiService } from '../../../core/services/room-api';
import { ImageUploadService } from '../../../core/services/image-upload.service';
import { Room, RoomRequest } from '../../../core/models/room.model';

@Component({
  selector: 'app-manager-rooms',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './rooms.html',
  styleUrl: './rooms.css'
})
export class ManagerRooms implements OnInit {
  private hotelApi    = inject(HotelApiService);
  private roomApi     = inject(RoomApiService);
  private imageUpload = inject(ImageUploadService);

  hotelId       = signal(0);
  hotelApproved = signal(true);
  rooms         = signal<Room[]>([]); // Using standard Room model
  loading       = signal(true);
  noHotel       = signal(false);
  showForm      = signal(false);
  editRoom      = signal<Room | null>(null);
  saving        = signal(false);
  successMsg    = signal('');
  errorMsg      = signal('');

  form: RoomRequest = { type: '', price: 0, availability: true, features: '', imageUrl: '' };

  ngOnInit(): void {
    this.hotelApi.getManagerHotel().subscribe({
      next: (h) => {
        this.hotelId.set(h.hotelId);
        this.hotelApproved.set(h.approval);
        this.roomApi.getRoomsByHotel(h.hotelId).subscribe({
          next: (rooms) => {
            this.rooms.set(rooms);
            this.loading.set(false);
          },
          error: () => this.loading.set(false)
        });
      },
      error: (err) => {
        if (err?.status === 404) this.noHotel.set(true);
        this.loading.set(false);
      }
    });
  }

  // ── Modal Actions ─────────────────────────────────────────────
  openCreate(): void {
    this.editRoom.set(null);
    this.form = { type: '', price: 0, availability: true, features: '', imageUrl: '' };
    this.errorMsg.set('');
    this.showForm.set(true);
  }

  openEdit(r: Room): void {
    this.editRoom.set(r);
    this.form = { 
      type: r.type, 
      price: r.price, 
      availability: r.availability, 
      features: r.features, 
      imageUrl: r.imageUrl 
    };
    this.errorMsg.set('');
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
  }

  // ── File selection (Single Image) ──────────────────────────────
  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0]; // Take only the first file
    if (!file) return;

    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) {
      this.errorMsg.set('Unsupported format. Use JPG, PNG, WEBP, or GIF.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.errorMsg.set('Image must be smaller than 5 MB.');
      return;
    }

    this.imageUpload.toDataUrl(file).subscribe((dataUrl: string) => {
      this.form.imageUrl = dataUrl; // Overwrite the single string
      this.errorMsg.set('');
    });
    
    input.value = ''; 
  }

  private buildPayload(): RoomRequest {
    return {
      type:         this.form.type.trim(),
      price:        this.form.price,
      availability: this.form.availability,
      features:     this.form.features?.trim() || undefined,
      imageUrl:     this.form.imageUrl?.trim() || undefined 
    };
  }

  // ── Save ───────────────────────────────────────────────────────
  save(): void {
    if (!this.form.type || !this.form.price) {
      this.errorMsg.set('Type and price are required.');
      return;
    }
    this.saving.set(true);
    
    const er  = this.editRoom();
    const hId = this.hotelId();
    
    const obs = er
      ? this.roomApi.updateRoom(hId, er.roomId, this.buildPayload())
      : this.roomApi.createRoom(hId, this.buildPayload());

    obs.subscribe({
      next: (savedRoom: Room) => {
        if (er) {
          this.rooms.update(list => list.map(r => r.roomId === er.roomId ? savedRoom : r));
        } else {
          this.rooms.update(list => [...list, savedRoom]);
        }

        this.showForm.set(false);
        this.saving.set(false);
        this.successMsg.set(er ? 'Room updated.' : 'Room created.');
        setTimeout(() => this.successMsg.set(''), 3000);
      },
      error: (e: Error) => {
        const action = er ? 'update' : 'create';
        const msg = e?.message;
        this.errorMsg.set(
          (!msg || msg.toLowerCase().includes('unexpected')) 
            ? `Failed to ${action} room. Check backend.` 
            : msg
        );
        this.saving.set(false);
      }
    });
  }

  // ── Delete ─────────────────────────────────────────────────────
  delete(roomId: number): void {
    if (!confirm('Delete this room?')) return;
    this.roomApi.deleteRoom(this.hotelId(), roomId).subscribe({
      next: () => {
        this.rooms.update(list => list.filter(r => r.roomId !== roomId));
      }
    });
  }
}