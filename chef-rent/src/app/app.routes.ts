import { Routes } from '@angular/router';
import { BookingsComponent } from './bookings/bookings.component';
import { ChefsComponent } from './chefs/chefs.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';

export const routes: Routes = [
  { path: '', redirectTo: 'chefs', pathMatch: 'full' },
  { path: 'chefs', component: ChefsComponent },
  { path: 'bookings', component: BookingsComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: '**', redirectTo: 'chefs' },
];