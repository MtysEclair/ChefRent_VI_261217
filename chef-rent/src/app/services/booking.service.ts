import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Booking } from '../booking';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly http = inject(HttpClient);

  private readonly url =
    'https://chefrent-ii-default-rtdb.europe-west1.firebasedatabase.app/bookings';

  saveBooking(booking: Booking) {
    return this.http.post<{ name: string }>(`${this.url}.json`, booking);
  }

  getBookings() {
    return this.http.get<Record<string, Booking> | null>(`${this.url}.json`);
  }

  updateBooking(id: string, changes: Partial<Booking>) {
    return this.http.patch<Partial<Booking>>(
      `${this.url}/${encodeURIComponent(id)}.json`,
      changes,
    );
  }

  deleteBooking(id: string) {
    return this.http.delete<null>(
      `${this.url}/${encodeURIComponent(id)}.json`,
    );
  }
}