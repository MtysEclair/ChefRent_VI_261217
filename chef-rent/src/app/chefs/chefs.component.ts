import { afterNextRender, Component, computed, inject, Injector, signal } from '@angular/core';
import { Booking } from '../booking';
import { Chef } from '../models/chef';
import { BookingService } from '../services/booking.service';
import { ChefService } from '../services/chef.service';

@Component({
  selector: 'app-chefs',
  templateUrl: './chefs.component.html',
  styleUrl: './chefs.component.css',
})
export class ChefsComponent {
  private readonly chefService = inject(ChefService);
  private readonly bookingService = inject(BookingService);
  private readonly injector = inject(Injector);

  readonly chefs = signal<Chef[]>([]);
  readonly loadingChefs = signal(true);
  readonly chefsError = signal('');
  readonly searchText = signal('');
  readonly selectedCuisine = signal('');
  readonly sortOrder = signal('default');
  readonly favoriteIds = signal<number[]>([]);
  readonly showFavoritesOnly = signal(false);

  readonly selectedChef = signal<Chef | null>(null);
  readonly days = signal(1);
  readonly saving = signal(false);
  readonly saveSuccess = signal('');
  readonly saveError = signal('');

  readonly cuisines = computed(() => {
    const cuisines = this.chefs().map((chef) => chef.cuisine);
    return [...new Set(cuisines)].sort();
  });

  readonly filteredChefs = computed(() => {
    const searchText = this.searchText().trim().toLowerCase();
    const cuisine = this.selectedCuisine();
    const sortOrder = this.sortOrder();
    const showFavoritesOnly = this.showFavoritesOnly();

    const result = this.chefs().filter((chef) => {
      const matchesName = chef.name.toLowerCase().includes(searchText);
      const matchesCuisine = cuisine === '' || chef.cuisine === cuisine;
      const matchesFavorites = !showFavoritesOnly || this.isFavorite(chef.id);

      return matchesName && matchesCuisine && matchesFavorites;
    });

    if (sortOrder === 'asc') {
      return result.sort((a, b) => a.daily_rate - b.daily_rate);
    }

    if (sortOrder === 'desc') {
      return result.sort((a, b) => b.daily_rate - a.daily_rate);
    }

    return result;
  });

  readonly totalPrice = computed(() => {
    const chef = this.selectedChef();
    const days = this.days();

    if (!chef || !Number.isInteger(days) || days < 1 || days > 30) {
      return null;
    }

    return chef.base_fee + chef.daily_rate * days;
  });

  constructor() {
    this.chefService.getChefs().subscribe({
      next: (data) => {
        this.chefs.set(data);
        this.loadingChefs.set(false);
      },
      error: () => {
        this.chefsError.set('A szakácsokat nem sikerült betölteni.');
        this.loadingChefs.set(false);
      },
    });
  }

  isFavorite(id: number): boolean {
    return this.favoriteIds().includes(id);
  }

  toggleFavorite(id: number): void {
    this.favoriteIds.update((ids) =>
      ids.includes(id) ? ids.filter((savedId) => savedId !== id) : [...ids, id],
    );
  }

  berel(chef: Chef): void {
    if (this.saving()) {
      return;
    }

    this.selectedChef.set(chef);
    this.days.set(1);
    this.saveSuccess.set('');
    this.saveError.set('');

    afterNextRender(() => {
      const daysInput = document.getElementById('booking-days');
      daysInput?.scrollIntoView({ block: 'center' });
      daysInput?.focus({ preventScroll: true });
    }, { injector: this.injector });
  }

  saveBooking(): void {
    const chef = this.selectedChef();
    const totalPrice = this.totalPrice();

    if (!chef || totalPrice === null || this.saving()) {
      return;
    }

    const booking: Booking = {
      chefId: chef.id,
      chefName: chef.name,
      days: this.days(),
      baseFee: chef.base_fee,
      dailyRate: chef.daily_rate,
      totalPrice,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    this.saving.set(true);
    this.saveSuccess.set('');
    this.saveError.set('');

    this.bookingService.saveBooking(booking).subscribe({
      next: () => {
        this.saving.set(false);
        this.selectedChef.set(null);
        this.saveSuccess.set(`A foglalás mentve: ${booking.chefName}.`);
      },
      error: () => {
        this.saving.set(false);
        this.saveError.set('A foglalást nem sikerült menteni. Próbáld újra.');
      },
    });
  }
}