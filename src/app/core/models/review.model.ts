export interface Review {
  reviewId: number;
  userId: number;
  hotelId: number;
  rating: number;
  comment: string;
  timestamp: string;
  managerResponse: string;
  responseTimestamp: string;
}

export interface ReviewRequest {
  userId: number;
  hotelId: number;
  rating: number;
  comment?: string;
  bookingId: number;
}
