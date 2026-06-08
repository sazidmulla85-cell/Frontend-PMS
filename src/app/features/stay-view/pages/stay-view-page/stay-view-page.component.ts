import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../../../core/auth/auth.service';
import { RoomsService } from '../../../rooms/services/rooms.service';
import {
  StayViewBooking,
  StayViewDate,
  StayViewModel,
  StayViewRoom,
  StayViewRoomGroup,
  StayViewService
} from '../../services/stay-view.service';

@Component({
  selector: 'app-stay-view-page',
  templateUrl: './stay-view-page.component.html',
  styleUrls: ['./stay-view-page.component.scss']
})
export class StayViewPageComponent implements OnInit {
  viewModel: StayViewModel | null = null;
  isLoading = true;
  errorMessage = '';
  selectedReservationId: number | null = null;

  private readonly collapsedGroups = new Set<string>();
  private propertyId: number | null = null;

  constructor(
    private readonly authService: AuthService,
    private readonly roomsService: RoomsService,
    private readonly stayViewService: StayViewService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.propertyId = this.authService.getSnapshot()?.propertyId ?? null;

    if (!this.propertyId) {
      this.isLoading = false;
      this.errorMessage = 'No property is linked to the current user session.';
      return;
    }

    this.loadView(this.stayViewService.getDefaultFocusDate());
  }

  navigate(offset: number): void {
    if (!this.viewModel) {
      return;
    }

    this.loadView(addDays(this.viewModel.focusDate, offset));
  }

  jumpToToday(): void {
    this.loadView(this.stayViewService.getDefaultFocusDate());
  }

  updateFocusDate(nextDate: string): void {
    if (!nextDate) {
      return;
    }

    this.loadView(nextDate);
  }

  toggleGroup(groupName: string): void {
    if (this.collapsedGroups.has(groupName)) {
      this.collapsedGroups.delete(groupName);
    } else {
      this.collapsedGroups.add(groupName);
    }

    if (this.viewModel) {
      this.loadView(this.viewModel.focusDate);
    }
  }

  createReservation(): void {
    const checkIn = this.viewModel?.focusDate ?? this.stayViewService.getDefaultFocusDate();
    const checkOut = addDays(checkIn, 1);

    this.router.navigate(['/reservations/create'], {
      queryParams: {
        checkIn,
        checkOut
      }
    });
  }

  getRoomStateLabel(state: StayViewRoom['state']): string {
    if (state === 'complimentary') {
      return 'Complimentary';
    }

    if (state === 'maintenance') {
      return 'Maintenance';
    }

    return 'Available';
  }

  getBookingTitle(booking: StayViewBooking): string {
    return `${booking.guestName} • ${booking.roomNumber} • ${booking.checkIn} to ${booking.checkOut}`;
  }

  openBooking(booking: StayViewBooking): void {
    this.selectedReservationId = booking.reservationId;
  }

  closeQuickView(): void {
    this.selectedReservationId = null;
  }

  refreshCurrentView(): void {
    if (this.viewModel) {
      this.loadView(this.viewModel.focusDate);
    }
  }

  markRoomClean(room: StayViewRoom): void {
    if (!this.propertyId || !room.roomId || room.housekeepingStatus === 'CLEAN') {
      return;
    }

    if (!window.confirm(`Mark room ${room.roomNumber} as clean?`)) {
      return;
    }

    this.roomsService
      .updateRoomStatus(
        this.propertyId,
        room.roomId,
        'AVAILABLE',
        'CLEAN',
        'Marked clean from stay view'
      )
      .subscribe({
        next: () => this.refreshCurrentView(),
        error: () => {
          this.errorMessage = `Unable to update housekeeping for room ${room.roomNumber}.`;
        }
      });
  }

  trackByDate(_: number, date: StayViewDate): string {
    return date.iso;
  }

  trackByGroup(_: number, group: StayViewRoomGroup): string {
    return group.name;
  }

  trackByRoom(_: number, room: StayViewRoom): string {
    return room.roomNumber;
  }

  trackByBooking(_: number, booking: StayViewBooking): string {
    return booking.id;
  }

  trackByIndex(index: number): number {
    return index;
  }

  private loadView(focusDate: string): void {
    if (!this.propertyId) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.stayViewService
      .getViewData(this.propertyId, focusDate, this.collapsedGroups)
      .subscribe({
        next: (viewModel) => {
          this.viewModel = viewModel;
          this.isLoading = false;
        },
        error: () => {
          this.errorMessage = 'Unable to load stay view data from the backend right now.';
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
