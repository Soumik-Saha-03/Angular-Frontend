export interface LoyaltyAccount {
  loyaltyId: number;
  userId: number;
  pendingPoints: number;
  pointsBalance: number;
  lastUpdated: string;
}

export interface RedemptionRecord {
  redemptionId: number;
  bookingId: number;
  pointsUsed: number;
  discountApplied: number;
  userId: number;
  status: 'SUCCESS' | 'REVERTED';
  redemptionDate: string;
}
