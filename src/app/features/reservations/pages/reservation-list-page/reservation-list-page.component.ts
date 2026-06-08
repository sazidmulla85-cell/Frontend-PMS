import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import {
  ReservationFilterOptionItem,
  ReservationFilters,
  ReservationListItem
} from '../../../../shared/models/reservation.model';
import { AuthService } from '../../../../core/auth/auth.service';
import { ReservationsService } from '../../services/reservations.service';

@Component({
  selector: 'app-reservation-list-page',
  templateUrl: './reservation-list-page.component.html',
  styleUrls: ['./reservation-list-page.component.scss']
})
export class ReservationListPageComponent implements OnInit {
  readonly topActions = [
    'Multi Booking',
    'Groups',
    'Out Of Order',
    'Complimentary',
    'Create Reservation'
  ];

  filterOptions: ReservationFilterOptionItem[] = [];
  filters!: ReservationFilters;
  reservations: ReservationListItem[] = [];
  allReservations: ReservationListItem[] = [];
  errorMessage = '';

  constructor(
    private readonly authService: AuthService,
    private readonly reservationsService: ReservationsService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.filterOptions = this.reservationsService.getFilterOptions();
    this.filters = this.reservationsService.getDefaultFilters();

    const propertyId = this.authService.getSnapshot()?.propertyId;

    if (!propertyId) {
      this.errorMessage = 'No property is linked to the current user session.';
      return;
    }

    this.reservationsService.getReservations(propertyId).subscribe({
      next: (reservations) => {
        this.allReservations = reservations;
        this.applyFilters();
      },
      error: () => {
        this.errorMessage = 'Unable to load reservations from the backend.';
      }
    });
  }

  applyFilters(): void {
    this.reservations = this.reservationsService.filterReservations(
      this.allReservations,
      this.filters
    );
  }

  handleTopAction(action: string): void {
    if (action === 'Multi Booking') {
      this.router.navigate(['/reservations/create'], { queryParams: { mode: 'multi' } });
      return;
    }

    if (action === 'Groups') {
      this.router.navigate(['/reservations/create'], { queryParams: { mode: 'group' } });
      return;
    }

    if (action === 'Out Of Order') {
      this.router.navigate(['/reservations/create'], { queryParams: { mode: 'out_of_order' } });
      return;
    }

    if (action === 'Complimentary') {
      this.router.navigate(['/reservations/create'], { queryParams: { mode: 'complimentary' } });
      return;
    }

    if (action === 'Create Reservation') {
      this.router.navigate(['/reservations/create']);
    }
  }

  downloadReservations(): void {
    this.reservationsService.downloadReservations(this.reservations);
  }

  openReservation(reservationId: number): void {
    this.router.navigate(['/reservations', reservationId]);
  }
}
