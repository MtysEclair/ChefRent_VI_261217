import { Component, computed, inject, signal } from '@angular/core';
import { Booking } from '../../booking';
import { BookingService } from '../../services/booking.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private readonly bookingService = inject(BookingService);

  readonly bookings = signal<Booking[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  readonly totalCount = computed(() => this.bookings().length);

  readonly activeBookings = computed(() =>
    this.bookings().filter((booking) => booking.status !== 'cancelled'),
  );

  readonly activeCount = computed(() => this.activeBookings().length);

  readonly cancelledCount = computed(() =>
    this.bookings().filter((booking) => booking.status === 'cancelled').length,
  );

  readonly expectedRevenue = computed(() =>
    this.activeBookings().reduce((sum, booking) => sum + booking.totalPrice, 0),
  );

  constructor() {
    this.bookingService.getBookings().subscribe({
      next: (data) => {
        this.bookings.set(Object.values(data ?? {}));
        this.loading.set(false);
      },
      error: () => {
        this.error.set('A foglalási statisztikát nem sikerült betölteni.');
        this.loading.set(false);
      },
    });
  }
}