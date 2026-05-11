import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ImageUploadService {

  /** Reads a File and returns its Base64 data URL */
  toDataUrl(file: File): Observable<string> {
    return new Observable<string>(observer => {
      const reader = new FileReader();
      reader.onload  = () => { observer.next(reader.result as string); observer.complete(); };
      reader.onerror = () => observer.error('Failed to read file.');
      reader.readAsDataURL(file);
    });
  }

  // ── Single image (rooms) ────────────────────────────────────────
  saveOne(key: string, dataUrl: string): void {
    try { localStorage.setItem(key, dataUrl); } catch { /* quota exceeded */ }
  }

  getOne(key: string): string | null {
    return localStorage.getItem(key);
  }

  removeOne(key: string): void {
    localStorage.removeItem(key);
  }

  // ── Multiple images (hotels) ────────────────────────────────────
  saveImages(key: string, images: string[]): void {
    try { localStorage.setItem(key, JSON.stringify(images)); } catch { /* quota exceeded */ }
  }

  getImages(key: string): string[] {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch { return []; }
  }

  addImage(key: string, dataUrl: string): void {
    const images = this.getImages(key);
    images.push(dataUrl);
    this.saveImages(key, images);
  }

  removeImage(key: string, index: number): void {
    const images = this.getImages(key);
    images.splice(index, 1);
    this.saveImages(key, images);
  }

  removeAllImages(key: string): void {
    localStorage.removeItem(key);
  }

  // ── Key helpers ─────────────────────────────────────────────────
  hotelImgsKey(hotelId: number): string { return `hotel_imgs_${hotelId}`; }
  roomImgsKey (roomId:  number): string { return `room_imgs_${roomId}`; }
}
