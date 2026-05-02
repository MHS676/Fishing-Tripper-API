export interface BookingPayload {
  boatId: string;
  tripId: string;
  tripDate: string; // ISO string, e.g., "2025-08-30"
  amount: string; // e.g., "full"
  bookingType: boolean;
  paymentMethodId: string;
  groupSize: number;
  userId: string;
  boatOwnerId: string;
  payFirst: number;
  payDue: number;
  bookingId: string;
}

export interface StripeMetadata {
  boatId: string;
  userId: string;
  amount: string; // Stripe metadata values are always strings
  payload: BookingPayload;
}

export interface StripeWebhookPayload {
  chargeId: string;
  amount: number;
  currency: string;
  metadata: string;
  receiptUrl: string;
  status: 'succeeded' | 'pending' | 'failed';
  transactionId: string;
}
