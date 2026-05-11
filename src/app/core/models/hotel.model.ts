export interface Hotel {
  hotelId: number;
  name: string;
  location: string;
  managerId?: number;
  amenities: string;
  imageUrl: string;
  rating: number;
  approval: boolean;
}

export interface HotelRequest {
  name: string;
  location: string;
  amenities?: string;
  imageUrl?: string;
}
