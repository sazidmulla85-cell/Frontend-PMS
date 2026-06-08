import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';

import { APP_CONFIG } from '../../../core/config/app.config';
import {
  BillToType,
  ReservationDetailModel,
  ReservationFilterOptionItem,
  ReservationFilters,
  ReservationListItem,
  GuestDocumentType,
  PaymentMethod
} from '../../../shared/models/reservation.model';

const RESERVATION_FILTER_OPTIONS: ReservationFilterOptionItem[] = [
  { label: 'Check-In Date', value: 'checkInDate' },
  { label: 'Check-Out Date', value: 'checkOutDate' },
  { label: 'Guest Name', value: 'guestName' },
  { label: 'Reservation Number', value: 'reservationNumber' }
];

interface BackendReservationSummary {
  reservationId: number;
  reservationNumber: string;
  guestName: string;
  checkInDate: string;
  checkOutDate: string;
  status: string;
  source: string;
  totalAmount: number;
  paymentStatus: string;
  complimentary?: boolean;
  groupBooking?: boolean;
  companyName?: string | null;
  roomNumbers: string[];
}

interface BackendReservationDetail {
  reservationId: number;
  reservationNumber: string;
  guestName: string;
  guestPhone: string;
  guestEmail?: string | null;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  adults: number;
  children: number;
  status: string;
  source: string;
  bookingDate: string;
  billToType: BillToType;
  paymentMethod: PaymentMethod;
  companyId?: number | null;
  companyName?: string | null;
  complimentary: boolean;
  groupBooking: boolean;
  groupCode?: string | null;
  mealPlan?: string | null;
  ratePlan?: string | null;
  specialRequests?: string | null;
  roomAmount: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  paymentStatus: string;
  roomNumbers: string[];
  roomAssignments: ReservationDetailModel['roomAssignments'];
  payments: ReservationDetailModel['payments'];
  charges: ReservationDetailModel['charges'];
  documents: ReservationDetailModel['documents'];
}

interface ReservationActionPayload {
  actedByPhone?: string;
  notes?: string;
}

export interface RecordPaymentPayload {
  amount: number;
  paymentMethod: PaymentMethod;
  referenceNumber?: string;
  notes?: string;
  receivedByPhone?: string;
}

export interface AddChargePayload {
  description: string;
  amount: number;
  createdByPhone?: string;
}

export interface ExchangeRoomPayload {
  roomId: number;
  actedByPhone?: string;
  notes?: string;
}

export interface UploadReservationDocumentPayload {
  documentType: GuestDocumentType | string;
  file: File;
  uploadedByPhone?: string;
}

export interface CreateReservationPayload {
  source: string;
  status: string;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  mealPlan: string;
  ratePlan: string;
  specialRequests?: string;
  roomAmount: number;
  taxAmount: number;
  discountAmount: number;
  bookedByPhone: string;
  billToType: BillToType;
  paymentMethod: PaymentMethod;
  companyId?: number;
  complimentary?: boolean;
  groupBooking?: boolean;
  groupCode?: string;
  guest: {
    fullName: string;
    email?: string;
    phone: string;
    country?: string;
    state?: string;
    city?: string;
    postalCode?: string;
    address?: string;
    idType?: string;
    idNumber?: string;
    notes?: string;
  };
  rooms: Array<{
    roomTypeId: number;
    roomId?: number;
    nightlyRate: number;
  }>;
}

@Injectable({
  providedIn: 'root'
})
export class ReservationsService {
  constructor(private readonly http: HttpClient) {}

  getFilterOptions(): ReservationFilterOptionItem[] {
    return RESERVATION_FILTER_OPTIONS;
  }

  getDefaultFilters(): ReservationFilters {
    const today = new Date();
    const fromDate = new Date(today);
    fromDate.setDate(today.getDate() - 14);

    return {
      fromDate: toIsoDate(fromDate),
      toDate: toIsoDate(today),
      filterBy: 'checkInDate',
      search: '',
      showCancelled: false
    };
  }

  getReservations(propertyId: number): Observable<ReservationListItem[]> {
    return this.http
      .get<BackendReservationSummary[]>(
        `${APP_CONFIG.apiBaseUrl}/properties/${propertyId}/reservations`
      )
      .pipe(
        map((reservations) =>
          reservations.map((reservation) => ({
            reservationId: reservation.reservationId,
            reservationNumber: reservation.reservationNumber,
            guestName: reservation.guestName,
            checkIn: reservation.checkInDate,
            checkOut: reservation.checkOutDate,
            source: reservation.source.replace('_', ' '),
            rooms: reservation.roomNumbers.length,
            nights: getNightDifference(
              reservation.checkInDate,
              reservation.checkOutDate
            ),
            amount: reservation.totalAmount,
            paymentStatus: reservation.paymentStatus.replace('_', ' '),
            roomNumbers: reservation.roomNumbers,
            status: reservation.status.toLowerCase() as ReservationListItem['status']
          }))
        )
      );
  }

  filterReservations(
    reservations: ReservationListItem[],
    filters: ReservationFilters
  ): ReservationListItem[] {
    return reservations.filter((reservation) => {
      if (!filters.showCancelled && reservation.status === 'cancelled') {
        return false;
      }

      const filterDate = this.getReservationFilterDate(reservation, filters.filterBy);
      const withinFromDate = !filters.fromDate || filterDate >= filters.fromDate;
      const withinToDate = !filters.toDate || filterDate <= filters.toDate;
      const normalizedSearch = filters.search.trim().toLowerCase();

      if (normalizedSearch.length === 0) {
        return withinFromDate && withinToDate;
      }

      return (
        withinFromDate &&
        withinToDate &&
        (reservation.reservationNumber.toLowerCase().includes(normalizedSearch) ||
          reservation.guestName.toLowerCase().includes(normalizedSearch) ||
          reservation.source.toLowerCase().includes(normalizedSearch))
      );
    });
  }

  getReservation(
    propertyId: number,
    reservationId: number
  ): Observable<ReservationDetailModel> {
    return this.http
      .get<BackendReservationDetail>(
        `${APP_CONFIG.apiBaseUrl}/properties/${propertyId}/reservations/${reservationId}`
      )
      .pipe(map((reservation) => this.mapReservationDetail(reservation)));
  }

  checkIn(
    propertyId: number,
    reservationId: number,
    payload: ReservationActionPayload
  ): Observable<ReservationDetailModel> {
    return this.postReservationAction(
      propertyId,
      reservationId,
      'check-in',
      payload
    );
  }

  checkOut(
    propertyId: number,
    reservationId: number,
    payload: ReservationActionPayload
  ): Observable<ReservationDetailModel> {
    return this.postReservationAction(
      propertyId,
      reservationId,
      'check-out',
      payload
    );
  }

  cancelReservation(
    propertyId: number,
    reservationId: number,
    payload: ReservationActionPayload
  ): Observable<ReservationDetailModel> {
    return this.postReservationAction(
      propertyId,
      reservationId,
      'cancel',
      payload
    );
  }

  markNoShow(
    propertyId: number,
    reservationId: number,
    payload: ReservationActionPayload
  ): Observable<ReservationDetailModel> {
    return this.postReservationAction(
      propertyId,
      reservationId,
      'no-show',
      payload
    );
  }

  recordPayment(
    propertyId: number,
    reservationId: number,
    payload: RecordPaymentPayload
  ): Observable<ReservationDetailModel> {
    return this.http
      .post<BackendReservationDetail>(
        `${APP_CONFIG.apiBaseUrl}/properties/${propertyId}/reservations/${reservationId}/payments`,
        payload
      )
      .pipe(map((reservation) => this.mapReservationDetail(reservation)));
  }

  addCharge(
    propertyId: number,
    reservationId: number,
    payload: AddChargePayload
  ): Observable<ReservationDetailModel> {
    return this.http
      .post<BackendReservationDetail>(
        `${APP_CONFIG.apiBaseUrl}/properties/${propertyId}/reservations/${reservationId}/charges`,
        payload
      )
      .pipe(map((reservation) => this.mapReservationDetail(reservation)));
  }

  undoCheckIn(
    propertyId: number,
    reservationId: number,
    payload: ReservationActionPayload
  ): Observable<ReservationDetailModel> {
    return this.postReservationAction(
      propertyId,
      reservationId,
      'undo-check-in',
      payload
    );
  }

  exchangeRoom(
    propertyId: number,
    reservationId: number,
    payload: ExchangeRoomPayload
  ): Observable<ReservationDetailModel> {
    return this.http
      .post<BackendReservationDetail>(
        `${APP_CONFIG.apiBaseUrl}/properties/${propertyId}/reservations/${reservationId}/exchange-room`,
        payload
      )
      .pipe(map((reservation) => this.mapReservationDetail(reservation)));
  }

  createReservation(
    propertyId: number,
    payload: CreateReservationPayload
  ): Observable<ReservationListItem> {
    return this.http
      .post<BackendReservationSummary>(
        `${APP_CONFIG.apiBaseUrl}/properties/${propertyId}/reservations`,
        payload
      )
      .pipe(
        map((reservation) => ({
          reservationId: reservation.reservationId,
          reservationNumber: reservation.reservationNumber,
          guestName: reservation.guestName,
          checkIn: reservation.checkInDate,
          checkOut: reservation.checkOutDate,
          source: reservation.source.replace('_', ' '),
          rooms: reservation.roomNumbers.length,
          nights: getNightDifference(
            reservation.checkInDate,
            reservation.checkOutDate
          ),
          amount: reservation.totalAmount,
          paymentStatus: reservation.paymentStatus.replace('_', ' '),
          companyName: reservation.companyName,
          complimentary: reservation.complimentary,
          groupBooking: reservation.groupBooking,
          roomNumbers: reservation.roomNumbers,
          status: reservation.status.toLowerCase() as ReservationListItem['status']
        }))
      );
  }

  uploadReservationDocument(
    propertyId: number,
    reservationId: number,
    payload: UploadReservationDocumentPayload
  ): Observable<ReservationDetailModel['documents'][number]> {
    const formData = new FormData();
    formData.append('documentType', payload.documentType);
    formData.append('file', payload.file);

    if (payload.uploadedByPhone) {
      formData.append('uploadedByPhone', payload.uploadedByPhone);
    }

    return this.http.post<ReservationDetailModel['documents'][number]>(
      `${APP_CONFIG.apiBaseUrl}/properties/${propertyId}/reservations/${reservationId}/documents`,
      formData
    );
  }

  getDocumentDownloadUrl(relativeUrl: string): string {
    return relativeUrl.startsWith('http')
      ? relativeUrl
      : `${APP_CONFIG.apiBaseUrl.replace(/\/api$/, '')}${relativeUrl}`;
  }

  downloadReservations(reservations: ReservationListItem[]): void {
    const header = [
      'Reservation Number',
      'Guest Name',
      'Check In',
      'Check Out',
      'Status',
      'Source',
      'Rooms',
      'Amount',
      'Payment Status',
      'Company'
    ];
    const rows = reservations.map((reservation) => [
      reservation.reservationNumber,
      reservation.guestName,
      reservation.checkIn,
      reservation.checkOut,
      reservation.status,
      reservation.source,
      reservation.roomNumbers.join(' | '),
      reservation.amount.toFixed(2),
      reservation.paymentStatus,
      reservation.companyName ?? ''
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `reservations-${toIsoDate(new Date())}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  private getReservationFilterDate(
    reservation: ReservationListItem,
    filterBy: ReservationFilters['filterBy']
  ): string {
    return filterBy === 'checkOutDate' ? reservation.checkOut : reservation.checkIn;
  }

  private postReservationAction(
    propertyId: number,
    reservationId: number,
    action: 'check-in' | 'check-out' | 'cancel' | 'no-show' | 'undo-check-in',
    payload: ReservationActionPayload
  ): Observable<ReservationDetailModel> {
    return this.http
      .post<BackendReservationDetail>(
        `${APP_CONFIG.apiBaseUrl}/properties/${propertyId}/reservations/${reservationId}/${action}`,
        payload
      )
      .pipe(map((reservation) => this.mapReservationDetail(reservation)));
  }

  private mapReservationDetail(
    reservation: BackendReservationDetail
  ): ReservationDetailModel {
    return {
      reservationId: reservation.reservationId,
      reservationNumber: reservation.reservationNumber,
      guestName: reservation.guestName,
      guestPhone: reservation.guestPhone,
      guestEmail: reservation.guestEmail,
      bookingDate: reservation.bookingDate,
      checkIn: reservation.checkInDate,
      checkOut: reservation.checkOutDate,
      nights: reservation.nights,
      adults: reservation.adults,
      children: reservation.children,
      status: reservation.status.toLowerCase() as ReservationDetailModel['status'],
      source: reservation.source.replace('_', ' '),
      billToType: reservation.billToType,
      paymentMethod: reservation.paymentMethod,
      companyId: reservation.companyId,
      companyName: reservation.companyName,
      complimentary: reservation.complimentary,
      groupBooking: reservation.groupBooking,
      groupCode: reservation.groupCode,
      mealPlan: reservation.mealPlan,
      ratePlan: reservation.ratePlan,
      specialRequests: reservation.specialRequests,
      roomAmount: reservation.roomAmount,
      taxAmount: reservation.taxAmount,
      discountAmount: reservation.discountAmount,
      totalAmount: reservation.totalAmount,
      paidAmount: reservation.paidAmount,
      balanceAmount: reservation.balanceAmount,
      paymentStatus: reservation.paymentStatus.replace('_', ' '),
      roomNumbers: reservation.roomNumbers,
      roomAssignments: reservation.roomAssignments,
      payments: reservation.payments,
      charges: reservation.charges,
      documents: reservation.documents ?? []
    };
  }
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getNightDifference(checkIn: string, checkOut: string): number {
  const start = new Date(`${checkIn}T00:00:00`);
  const end = new Date(`${checkOut}T00:00:00`);
  return Math.max(
    Math.round((end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000)),
    1
  );
}
