import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Hotel, HotelRequest } from '../models/hotel.model';

@Injectable({ providedIn: 'root' })
export class HotelApiService {

  private http = inject(HttpClient);
  private BASE = `${environment.apiUrl}/api/hotels`;

  // ── Public ──────────────────────────────────────────────────
  getApprovedHotels() {
    return this.http.get<Hotel[]>(`${this.BASE}/approved-hotels`);
  }

  // ── Guest ───────────────────────────────────────────────────
  getHotelById(id: number) {
    return this.http.get<Hotel>(`${this.BASE}/${id}`);
  }

  searchHotels(name?: string, location?: string) {
    return this.http.get<Hotel[]>(`${this.BASE}/search`, {
      params: {
        ...(name     && { name }),
        ...(location && { location })
      }
    });
  }

  getAvailableRooms(hotelId: number, roomType: string, checkIn: string, checkOut: string) {
    return this.http.get(`${this.BASE}/rooms/available`, {
      params: { hotelId, roomType, checkIn, checkOut }
    });
  }

  // ── Manager ─────────────────────────────────────────────────
  getManagerHotel() {
    return this.http.get<Hotel>(`${this.BASE}/manager`);
  }

  createHotel(req: HotelRequest) {
    return this.http.post<Hotel>(`${this.BASE}`, req);
  }

  updateHotel(id: number, req: HotelRequest) {
    return this.http.put<Hotel>(`${this.BASE}/${id}`, req);
  }

  uploadHotelImage(hotelId: number, file: File) {
    const fd = new FormData();
    fd.append('file', file);
    return this.http.post(`${this.BASE}/${hotelId}/upload-image`, fd, { responseType: 'text' });
  }

  deleteOwnHotel() {
    return this.http.delete<string>(`${this.BASE}/delete-hotel`);
  }

  // ── Admin ───────────────────────────────────────────────────
  approveHotel(id: number) {
    return this.http.patch<Hotel>(`${this.BASE}/${id}/approve`, {});
  }

  adminDeleteHotel(id: number) {
    return this.http.delete<string>(`${this.BASE}/${id}`);
  }

  adminSearchHotels(name?: string, location?: string) {
    return this.http.get<Hotel[]>(`${this.BASE}/admin/search`, {
      params: {
        ...(name     && { name }),
        ...(location && { location })
      }
    });
  }
}
