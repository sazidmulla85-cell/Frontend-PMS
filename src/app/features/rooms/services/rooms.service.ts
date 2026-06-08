import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, forkJoin, map } from 'rxjs';

import { APP_CONFIG } from '../../../core/config/app.config';
import { RoomModel } from '../../../shared/models/room.model';
import { RoomsViewModel } from '../../../shared/models/room-type.model';

interface BackendRoomsViewResponse {
  propertyId: number;
  propertyName: string;
  businessDate?: string;
  summary?: {
    guests: number;
    assigned?: number;
    checkedIn?: number;
    checkingOut?: number;
    occupied?: number;
    available: number;
    maintenance: number;
    outOfOrder: number;
  };
  roomTypes: Array<{
    roomTypeId: number;
    name: string;
    baseRate?: number;
    summary?: {
      guests: number;
      assigned?: number;
      checkedIn?: number;
      checkingOut?: number;
      occupied?: number;
      available: number;
      maintenance: number;
      outOfOrder: number;
    };
    rooms: Array<{
      roomId: number;
      reservationId?: number | null;
      roomNumber: string;
      roomTypeName: string;
      status: string;
      occupancyStatus?: string;
      housekeepingStatus: string;
      currentGuestName?: string | null;
      reservationNumber?: string | null;
      checkInDate?: string | null;
      checkOutDate?: string | null;
    }>;
  }>;
}

interface BackendStayViewResponse {
  summary?: {
    guests: number;
  };
  roomGroups: Array<{
    rooms: Array<{
      roomNumber: string;
      state: string;
      bookings: Array<{
        reservationId?: number;
        reservationNumber?: string;
        guestName: string;
        status: string;
        checkInDate: string;
        checkOutDate: string;
      }>;
    }>;
  }>;
}

@Injectable({
  providedIn: 'root'
})
export class RoomsService {
  constructor(private readonly http: HttpClient) {}

  getDefaultBusinessDate(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  getRoomsViewData(propertyId: number, businessDate: string): Observable<RoomsViewModel> {
    const safeBusinessDate = businessDate || this.getDefaultBusinessDate();
    const roomParams = new HttpParams().set('businessDate', safeBusinessDate);
    const stayViewParams = new HttpParams()
      .set('focusDate', safeBusinessDate)
      .set('days', '1');

    return forkJoin({
      rooms: this.http.get<BackendRoomsViewResponse>(
        `${APP_CONFIG.apiBaseUrl}/properties/${propertyId}/rooms`,
        { params: roomParams }
      ),
      stayView: this.http.get<BackendStayViewResponse>(
        `${APP_CONFIG.apiBaseUrl}/properties/${propertyId}/stay-view`,
        { params: stayViewParams }
      )
    }).pipe(
      map(({ rooms, stayView }) => {
        const stayLookup = this.createStayLookup(stayView);
        const roomTypes = rooms.roomTypes.map((roomType) => {
          const mappedRooms = roomType.rooms.map((room) => this.toRoomModel(room, stayLookup));

          return {
            roomTypeId: roomType.roomTypeId,
            name: roomType.name,
            baseRate: roomType.baseRate,
            summary: this.summarizeRooms(mappedRooms),
            rooms: mappedRooms
          };
        });

        const allRooms = roomTypes.flatMap((roomType) => roomType.rooms);

        return {
          summary: this.summarizeRooms(allRooms, stayView.summary?.guests),
          businessDate: rooms.businessDate ?? safeBusinessDate,
          roomTypes
        };
      })
    );
  }

  updateRoomStatus(
    propertyId: number,
    roomId: number,
    status: 'AVAILABLE' | 'MAINTENANCE' | 'OUT_OF_ORDER',
    housekeepingStatus = 'CLEAN',
    notes?: string
  ): Observable<RoomModel> {
    return this.http
      .post<BackendRoomsViewResponse['roomTypes'][number]['rooms'][number]>(
        `${APP_CONFIG.apiBaseUrl}/properties/${propertyId}/rooms/${roomId}/status`,
        {
          status,
          housekeepingStatus,
          notes
        }
      )
      .pipe(map((room) => this.toRoomModel(room, new Map())));
  }

  private toRoomModel(
    room: BackendRoomsViewResponse['roomTypes'][number]['rooms'][number],
    stayLookup: Map<string, StayLookupItem>
  ): RoomModel {
    const stayItem = stayLookup.get(room.roomNumber);
    const resolvedStatus = this.resolveStatus(room, stayItem);
    const activeStayDetails = this.resolveActiveStayDetails(room, stayItem, resolvedStatus);

    return {
      roomId: room.roomId,
      reservationId: activeStayDetails?.reservationId ?? room.reservationId ?? undefined,
      roomNumber: room.roomNumber,
      status: resolvedStatus,
      guestName: activeStayDetails?.guestName,
      reservationNumber: activeStayDetails?.reservationNumber,
      checkInDate: activeStayDetails?.checkInDate,
      checkOutDate: activeStayDetails?.checkOutDate,
      indicator: this.mapIndicator(resolvedStatus, activeStayDetails?.guestName),
      housekeepingStatus: room.housekeepingStatus.replace('_', ' ')
    };
  }

  private resolveStatus(
    room: BackendRoomsViewResponse['roomTypes'][number]['rooms'][number],
    stayItem?: StayLookupItem
  ): RoomModel['status'] {
    if (room.status === 'MAINTENANCE') {
      return 'maintenance';
    }

    if (room.status === 'OUT_OF_ORDER') {
      return 'out_of_order';
    }

    if (stayItem) {
      return stayItem.status;
    }

    return this.mapStatus(room.occupancyStatus || room.status);
  }

  private mapStatus(status: string): RoomModel['status'] {
    switch (status.toLowerCase()) {
      case 'assigned':
        return 'assigned';
      case 'checked_in':
        return 'checked_in';
      case 'checking_out':
        return 'checking_out';
      case 'maintenance':
        return 'maintenance';
      case 'out_of_order':
        return 'out_of_order';
      default:
        return 'available';
    }
  }

  private mapIndicator(status: RoomModel['status'], currentGuestName?: string | null): string {
    switch (status) {
      case 'assigned':
        return 'A';
      case 'checked_in':
        return currentGuestName ? 'IN' : 'CI';
      case 'checking_out':
        return 'OUT';
      case 'maintenance':
        return 'MX';
      case 'out_of_order':
        return 'OO';
      default:
        return 'AV';
    }
  }

  private createStayLookup(stayView: BackendStayViewResponse): Map<string, StayLookupItem> {
    const lookup = new Map<string, StayLookupItem>();

    stayView.roomGroups.forEach((group) => {
      group.rooms.forEach((room) => {
        const activeBooking = room.bookings.find((booking) => {
          const normalizedStatus = booking.status.toLowerCase();
          return normalizedStatus !== 'cancelled'
            && normalizedStatus !== 'no_show'
            && normalizedStatus !== 'checked_out';
        });

        if (activeBooking) {
          lookup.set(room.roomNumber, {
            status: this.mapStatus(activeBooking.status),
            guestName: activeBooking.guestName,
            reservationId: activeBooking.reservationId,
            reservationNumber: activeBooking.reservationNumber,
            checkInDate: activeBooking.checkInDate,
            checkOutDate: activeBooking.checkOutDate
          });
          return;
        }

        if (room.state.toLowerCase() === 'maintenance') {
          lookup.set(room.roomNumber, { status: 'maintenance' });
        }
      });
    });

    return lookup;
  }

  private resolveActiveStayDetails(
    room: BackendRoomsViewResponse['roomTypes'][number]['rooms'][number],
    stayItem: StayLookupItem | undefined,
    resolvedStatus: RoomModel['status']
  ): StayLookupItem | undefined {
    if (stayItem) {
      return stayItem;
    }

    if (
      resolvedStatus === 'assigned' ||
      resolvedStatus === 'checked_in' ||
      resolvedStatus === 'checking_out'
    ) {
      return {
        status: resolvedStatus,
        guestName: room.currentGuestName ?? undefined,
        reservationId: room.reservationId ?? undefined,
        reservationNumber: room.reservationNumber ?? undefined,
        checkInDate: room.checkInDate ?? undefined,
        checkOutDate: room.checkOutDate ?? undefined
      };
    }

    return undefined;
  }

  private summarizeRooms(rooms: RoomModel[], guestCount?: number) {
    const assigned = rooms.filter((room) => room.status === 'assigned').length;
    const checkedIn = rooms.filter((room) => room.status === 'checked_in').length;
    const checkingOut = rooms.filter((room) => room.status === 'checking_out').length;
    const available = rooms.filter((room) => room.status === 'available').length;
    const maintenance = rooms.filter((room) => room.status === 'maintenance').length;
    const outOfOrder = rooms.filter((room) => room.status === 'out_of_order').length;

    return {
      guests: guestCount ?? checkedIn + checkingOut,
      assigned,
      checkedIn,
      checkingOut,
      available,
      maintenance,
      outOfOrder
    };
  }
}

interface StayLookupItem {
  status: RoomModel['status'];
  guestName?: string;
  reservationId?: number;
  reservationNumber?: string;
  checkInDate?: string;
  checkOutDate?: string;
}
