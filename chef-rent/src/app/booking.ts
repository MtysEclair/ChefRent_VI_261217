export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';

export interface Booking {
  chefId: number;
  chefName: string;
  days: number;
  totalPrice: number;
  createdAt: string;
  baseFee?: number;
  dailyRate?: number;
  status?: BookingStatus;
}