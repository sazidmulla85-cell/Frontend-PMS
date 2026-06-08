import { Component, OnInit } from '@angular/core';

import { AuthService } from '../../../../core/auth/auth.service';
import { RoomsViewModel } from '../../../../shared/models/room-type.model';
import { RoomsService } from '../../services/rooms.service';

@Component({
  selector: 'app-rooms-view-page',
  templateUrl: './rooms-view-page.component.html',
  styleUrls: ['./rooms-view-page.component.scss']
})
export class RoomsViewPageComponent implements OnInit {
  roomsViewData: RoomsViewModel | null = null;
  businessDate = '';
  errorMessage = '';
  isLoading = true;
  selectedReservationId: number | null = null;
  private propertyId: number | null = null;

  constructor(
    private readonly authService: AuthService,
    private readonly roomsService: RoomsService
  ) {}

  ngOnInit(): void {
    this.propertyId = this.authService.getSnapshot()?.propertyId ?? null;
    this.businessDate = this.roomsService.getDefaultBusinessDate();

    if (!this.propertyId) {
      this.isLoading = false;
      this.errorMessage = 'No property is linked to the current user session.';
      return;
    }

    this.loadView(this.businessDate);
  }

  updateBusinessDate(nextDate: string): void {
    if (!nextDate) {
      return;
    }

    this.loadView(nextDate);
  }

  navigate(offset: number): void {
    this.loadView(addDays(this.businessDate, offset));
  }

  jumpToToday(): void {
    this.loadView(this.roomsService.getDefaultBusinessDate());
  }

  openReservationQuickView(reservationId: number): void {
    this.selectedReservationId = reservationId;
  }

  closeQuickView(): void {
    this.selectedReservationId = null;
  }

  refreshCurrentView(): void {
    this.loadView(this.businessDate);
  }

  markRoomClean(roomId?: number | null): void {
    if (!this.propertyId || !roomId) {
      return;
    }

    if (!window.confirm('Mark this room as clean?')) {
      return;
    }

    this.roomsService
      .updateRoomStatus(
        this.propertyId,
        roomId,
        'AVAILABLE',
        'CLEAN',
        'Marked clean from rooms view'
      )
      .subscribe({
        next: () => this.refreshCurrentView(),
        error: () => {
          this.errorMessage = 'Unable to update housekeeping status.';
        }
      });
  }

  private loadView(businessDate: string): void {
    if (!this.propertyId) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.roomsService.getRoomsViewData(this.propertyId, businessDate).subscribe({
      next: (roomsViewData) => {
        this.roomsViewData = roomsViewData;
        this.businessDate = roomsViewData.businessDate;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load rooms data from the backend.';
        this.isLoading = false;
      }
    });
  }
}

function addDays(iso: string, days: number): string {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);

  const nextYear = date.getUTCFullYear();
  const nextMonth = `${date.getUTCMonth() + 1}`.padStart(2, '0');
  const nextDay = `${date.getUTCDate()}`.padStart(2, '0');
  return `${nextYear}-${nextMonth}-${nextDay}`;
}
