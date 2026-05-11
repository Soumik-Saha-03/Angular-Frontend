export interface Room {
  roomId: number;
  type: string;
  price: number;
  availability: boolean;
  features: string;
  imageUrl: string;
}

export interface RoomRequest {
  type: string;
  price: number;
  availability?: boolean;
  features?: string;
  imageUrl?: string;
}

export interface RoomFilterRequest {
  hotelId: number;
  roomType: string;
  checkIn: string;
  checkOut: string;
}
