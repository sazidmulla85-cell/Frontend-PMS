import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';

import { APP_CONFIG } from '../../../core/config/app.config';

type StayBookingStatus =
  | 'assigned'
  | 'checked_in'
  | 'checked_out'
  | 'maintenance'
  | 'complimentary';

type RoomAvailabilityState = 'available' | 'maintenance' | 'complimentary';

export interface StayViewDate {
  iso: string;
  dayLabel: string;
  dayName: string;
  monthLabel: string;
  isFocusDate: boolean;
}

export interface StayViewSummary {
  guests: number;
  occupied: number;
  available: number;
  complimentary: number;
  maintenance: number;
}

export interface StayViewLegendItem {
  key: StayBookingStatus;
  label: string;
}

export interface StayViewBooking {
  id: string;
  reservationId: number;
  reservationNumber: string;
  guestName: string;
  roomNumber: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  source: string;
  status: StayBookingStatus;
  startColumn: number;
  span: number;
  startsBeforeRange: boolean;
  endsAfterRange: boolean;
  startInsetDays: number;
  endInsetDays: number;
}

export interface StayViewRoom {
  roomId: number;
  roomNumber: string;
  indicator: string;
  state: RoomAvailabilityState;
  housekeepingStatus: string;
  bookings: StayViewBooking[];
}

export interface StayViewRoomGroup {
  name: string;
  collapsed: boolean;
  dailyAvailability: number[];
  rooms: StayViewRoom[];
}

export interface StayViewModel {
  focusDate: string;
  legend: StayViewLegendItem[];
  dates: StayViewDate[];
  summary: StayViewSummary;
  roomGroups: StayViewRoomGroup[];
  footerAvailability: number[];
}

interface BackendStayViewResponse {
  propertyId: number;
  propertyName: string;
  focusDate: string;
  legend: Array<{ key: string; label: string }>;
  dates: Array<{
    iso: string;
    dayLabel: string;
    dayName: string;
    monthLabel: string;
    focusDate: boolean;
  }>;
  summary: StayViewSummary;
  roomGroups: Array<{
    name: string;
    dailyAvailability: number[];
    rooms: Array<{
      roomId: number;
      roomNumber: string;
      indicator: string;
      state: string;
      housekeepingStatus: string;
      bookings: Array<{
        reservationId: number;
        reservationNumber: string;
        guestName: string;
        roomNumber: string;
        roomType: string;
        status: string;
        checkInDate: string;
        checkOutDate: string;
        guests: number;
        startColumn: number;
        span: number;
        startsBeforeRange: boolean;
        endsAfterRange: boolean;
      }>;
    }>;
  }>;
  footerAvailability: number[];
}

interface RawStayViewBooking {
  id: string;
  reservationId: number;
  reservationNumber: string;
  guestName: string;
  roomNumber: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  source: string;
  status: StayBookingStatus;
  startColumn: number;
  span: number;
  startsBeforeRange: boolean;
  endsAfterRange: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class StayViewService {
  constructor(private readonly http: HttpClient) {}

  getDefaultFocusDate(): string {
    return new Date().toISOString().slice(0, 10);
  }

  getViewData(
    propertyId: number,
    focusDate: string,
    collapsedGroups: ReadonlySet<string>,
    dayCount = 7
  ): Observable<StayViewModel> {
    const params = new HttpParams()
      .set('focusDate', focusDate || this.getDefaultFocusDate())
      .set('days', String(dayCount));

    return this.http
      .get<BackendStayViewResponse>(
        `${APP_CONFIG.apiBaseUrl}/properties/${propertyId}/stay-view`,
        { params }
      )
      .pipe(
        map((response) => {
          const legend = response.legend
            .map((item) => ({
              key: this.mapBookingStatus(item.key),
              label: item.key.toLowerCase() === 'checking_out' ? 'Checked in' : item.label
            }))
            .filter(
              (item, index, items) =>
                items.findIndex((candidate) => candidate.key === item.key) === index
            );

          return ({
          focusDate: response.focusDate,
          legend,
          dates: response.dates.map((date) => ({
            iso: date.iso,
            dayLabel: date.dayLabel,
            dayName: date.dayName,
            monthLabel: date.monthLabel,
            isFocusDate: date.focusDate
          })),
          summary: response.summary,
          roomGroups: response.roomGroups.map((group) => ({
            name: group.name,
            collapsed: collapsedGroups.has(group.name),
            dailyAvailability: group.dailyAvailability,
            rooms: group.rooms.map((room) => ({
              roomId: room.roomId,
              roomNumber: room.roomNumber,
              indicator: room.indicator,
              state: this.mapRoomState(room.state),
              housekeepingStatus: room.housekeepingStatus,
              bookings: this.mergeRoomBookings(
                room.bookings
                  .filter((booking) => booking.status.toLowerCase() !== 'cancelled')
                  .filter((booking) => booking.span > 0)
                  .filter((booking) => booking.guestName.trim().length > 0)
                  .map((booking) => ({
                    id: String(booking.reservationId),
                    reservationId: booking.reservationId,
                    reservationNumber: booking.reservationNumber,
                    guestName: booking.guestName,
                    roomNumber: booking.roomNumber,
                    roomType: booking.roomType,
                    checkIn: booking.checkInDate,
                    checkOut: booking.checkOutDate,
                    guests: booking.guests,
                    source: '',
                    status: this.mapBookingStatus(booking.status),
                    startColumn: booking.startColumn,
                    span: booking.span,
                    startsBeforeRange: booking.startsBeforeRange,
                    endsAfterRange: booking.endsAfterRange
                  }))
              )
            }))
          })),
          footerAvailability: response.footerAvailability
        });
        })
      );
  }

  private mapBookingStatus(status: string): StayBookingStatus {
    switch (status.toLowerCase()) {
      case 'checked_in':
        return 'checked_in';
      case 'checking_out':
        return 'checked_in';
      case 'checked_out':
        return 'checked_out';
      case 'maintenance':
        return 'maintenance';
      case 'complimentary':
        return 'complimentary';
      default:
        return 'assigned';
    }
  }

  private mapRoomState(state: string): RoomAvailabilityState {
    switch (state.toLowerCase()) {
      case 'maintenance':
        return 'maintenance';
      case 'complimentary':
        return 'complimentary';
      default:
        return 'available';
    }
  }

  private mergeRoomBookings(bookings: RawStayViewBooking[]): StayViewBooking[] {
    const merged: StayViewBooking[] = [];

    bookings
      .slice()
      .sort((left, right) => left.startColumn - right.startColumn)
      .forEach((booking) => {
        const previous = merged[merged.length - 1];
        const previousEnd = previous ? previous.startColumn + previous.span - 1 : -1;
        const currentEnd = booking.startColumn + booking.span - 1;

        if (
          previous &&
          previous.reservationId === booking.reservationId &&
          previous.roomNumber === booking.roomNumber &&
          booking.startColumn <= previousEnd + 1
        ) {
          previous.startColumn = Math.min(previous.startColumn, booking.startColumn);
          previous.span = Math.max(previousEnd, currentEnd) - previous.startColumn + 1;
          previous.startsBeforeRange = previous.startsBeforeRange || booking.startsBeforeRange;
          previous.endsAfterRange = previous.endsAfterRange || booking.endsAfterRange;
          previous.status = this.mergeStatuses(previous.status, booking.status);
          previous.startInsetDays = previous.startsBeforeRange ? 0 : 0.5;
          previous.endInsetDays = previous.endsAfterRange ? 0 : 0.5;
          return;
        }

        merged.push({
          ...booking,
          startInsetDays: booking.startsBeforeRange ? 0 : 0.5,
          endInsetDays: booking.endsAfterRange ? 0 : 0.5
        });
      });

    return merged;
  }

  private mergeStatuses(
    current: StayBookingStatus,
    incoming: StayBookingStatus
  ): StayBookingStatus {
    if (current === 'checked_in' || incoming === 'checked_in') {
      return 'checked_in';
    }

    if (current === 'assigned' || incoming === 'assigned') {
      return 'assigned';
    }

    if (current === 'checked_out' || incoming === 'checked_out') {
      return 'checked_out';
    }

    if (current === 'maintenance' || incoming === 'maintenance') {
      return 'maintenance';
    }

    return 'complimentary';
  }
}
