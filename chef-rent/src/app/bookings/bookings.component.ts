import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Booking, BookingStatus } from '../booking';
import { Chef } from '../models/chef';
import { BookingService } from '../services/booking.service';
import { ChefService } from '../services/chef.service';

type SavedBooking = Booking & { id: string };

@Component({
  selector: 'app-bookings',
  imports: [ReactiveFormsModule],
  templateUrl: './bookings.component.html',
  styleUrl: './bookings.component.css',
})
export class BookingsComponent {
  private readonly bookingService = inject(BookingService);
  private readonly chefService = inject(ChefService);
  private readonly chefs = signal<Chef[]>([]);

  readonly bookings = signal<SavedBooking[]>([]);
  readonly loadingBookings = signal(true);
  readonly bookingsError = signal('');
  readonly bookingActionInProgress = signal(false);
  readonly bookingActionMessage = signal('');
  readonly bookingActionError = signal('');
  readonly searchText = signal('');
  readonly statusFilter = signal('all');
  readonly editingBooking = signal<SavedBooking | null>(null);

  readonly bookingStatuses = [
    { value: 'pending', label: 'Függőben' },
    { value: 'confirmed', label: 'Megerősítve' },
    { value: 'cancelled', label: 'Lemondva' },
  ] as const;

  readonly editForm = new FormGroup({
    days: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(1),
      Validators.max(30),
      (control) => Number.isInteger(control.value) ? null : { wholeDays: true },
    ]),
    status: new FormControl<BookingStatus>('pending', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  readonly filteredBookings = computed(() => {
    const searchText = this.searchText().trim().toLowerCase();
    const filter = this.statusFilter();

    return this.bookings().filter((booking) => {
      const status = booking.status ?? 'pending';
      const matchesName = booking.chefName.toLowerCase().includes(searchText);
      const matchesStatus =
        filter === 'all' ||
        filter === status ||
        (filter === 'active' && status !== 'cancelled');

      return matchesName && matchesStatus;
    });
  });

  readonly bookingCount = computed(() => this.filteredBookings().length);

  readonly bookingTotal = computed(() =>
    this.filteredBookings().reduce((sum, booking) => sum + booking.totalPrice, 0),
  );

  constructor() {
    this.chefService.getChefs().subscribe({
      next: (chefs) => this.chefs.set(chefs),
      error: () => this.chefs.set([]),
    });

    this.loadBookings();
  }

  statusLabel(status: BookingStatus | undefined): string {
    return this.bookingStatuses.find((item) => item.value === (status ?? 'pending'))?.label
      ?? 'Függőben';
  }

  startEditing(booking: SavedBooking): void {
    this.bookingActionMessage.set('');
    this.bookingActionError.set('');
    this.editForm.reset({
      days: booking.days,
      status: booking.status ?? 'pending',
    });
    this.editingBooking.set(booking);
  }

  cancelEditing(): void {
    this.editingBooking.set(null);
    this.bookingActionError.set('');
  }

  saveBookingEdit(): void {
    const booking = this.editingBooking();

    if (!booking || this.bookingActionInProgress()) {
      return;
    }

    this.editForm.markAllAsTouched();
    const { days, status } = this.editForm.getRawValue();

    if (this.editForm.invalid || days === null) {
      return;
    }

    const chef = this.chefs().find((item) => item.id === booking.chefId);
    const baseFee = booking.baseFee ?? chef?.base_fee;
    const dailyRate = booking.dailyRate ?? chef?.daily_rate;

    if (baseFee === undefined || dailyRate === undefined) {
      this.bookingActionError.set('A foglalás díjai nem érhetők el.');
      return;
    }

    this.bookingActionMessage.set('');
    this.bookingActionError.set('');
    this.bookingActionInProgress.set(true);

    this.bookingService.updateBooking(booking.id, {
      days,
      status,
      baseFee,
      dailyRate,
      totalPrice: baseFee + dailyRate * days,
    }).subscribe({
      next: () => {
        this.editingBooking.set(null);
        this.bookingActionInProgress.set(false);
        this.bookingActionMessage.set('A foglalás módosításai elmentve.');
        this.loadBookings();
      },
      error: () => {
        this.bookingActionInProgress.set(false);
        this.bookingActionError.set('A módosítás mentése nem sikerült.');
      },
    });
  }

  deleteBooking(booking: SavedBooking): void {
    if (this.bookingActionInProgress()) {
      return;
    }

    if (!confirm(`Biztosan törlöd ezt a foglalást? ${booking.chefName}, ${booking.days} nap.`)) {
      return;
    }

    this.bookingActionMessage.set('');
    this.bookingActionError.set('');
    this.bookingActionInProgress.set(true);

    this.bookingService.deleteBooking(booking.id).subscribe({
      next: () => {
        this.bookingActionInProgress.set(false);
        this.bookingActionMessage.set('A foglalás törölve.');
        this.loadBookings();
      },
      error: () => {
        this.bookingActionInProgress.set(false);
        this.bookingActionError.set('A törlés nem sikerült.');
      },
    });
  }

  exportCsv(): void {
    const bookings = this.filteredBookings();

    if (this.loadingBookings() || this.bookingsError() || bookings.length === 0) {
      return;
    }

    const header = ['Szakács', 'Állapot', 'Napok', 'Összeg'];
    const rows = bookings.map((booking) => [
      booking.chefName,
      this.statusLabel(booking.status),
      booking.days,
      booking.totalPrice,
    ]);

    const csv = [header, ...rows]
      .map((row) => row.map((value) => this.csvCell(value)).join(';'))
      .join('\r\n');

    const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'chefrent-foglalasok.csv';
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private csvCell(value: string | number): string {
    return `"${String(value).replaceAll('"', '""')}"`;
  }

  private loadBookings(): void {
    this.loadingBookings.set(true);
    this.bookingsError.set('');

    this.bookingService.getBookings().subscribe({
      next: (data) => {
        const bookings = Object.entries(data ?? {}).map(([id, booking]) => ({
          ...booking,
          id,
        }));

        this.bookings.set(bookings);
        this.loadingBookings.set(false);
      },
      error: () => {
        this.bookingsError.set('A foglalásokat nem sikerült betölteni.');
        this.loadingBookings.set(false);
      },
    });
  }
}