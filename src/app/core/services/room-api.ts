import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Room, RoomRequest } from '../models/room.model';

@Injectable({ providedIn: 'root' })
export class RoomApiService {

  private http = inject(HttpClient);

  private base(hotelId: number): string {
    return `${environment.apiUrl}/api/hotels/${hotelId}/rooms`;
  }

  getRoomsByHotel(hotelId: number) {
    return this.http.get<Room[]>(this.base(hotelId));
  }

  getRoomById(hotelId: number, roomId: number) {
    return this.http.get<Room>(`${this.base(hotelId)}/${roomId}`);
  }

  createRoom(hotelId: number, req: RoomRequest) {
    return this.http.post<Room>(this.base(hotelId), req);
  }

  updateRoom(hotelId: number, roomId: number, req: RoomRequest) {
    return this.http.put<Room>(`${this.base(hotelId)}/${roomId}`, req);
  }

  deleteRoom(hotelId: number, roomId: number) {
    return this.http.delete<string>(`${this.base(hotelId)}/${roomId}`);
  }
}
