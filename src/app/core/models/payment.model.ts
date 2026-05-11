export type PaymentStatus = 'SUCCESS' | 'FAILED' | 'REFUNDED';

export type PaymentMethod =
  | 'CREDIT_CARD'
  | 'DEBIT_CARD'
  | 'UPI'
  | 'NET_BANKING'
  | 'WALLET';

export interface Payment {
  paymentId: number;
  userId: number;
  bookingId: number;
  amount: number;
  status: PaymentStatus;
  paymentMethod: PaymentMethod;
  razorpayOrderId: string;
  razorpayPaymentId: string;
}
