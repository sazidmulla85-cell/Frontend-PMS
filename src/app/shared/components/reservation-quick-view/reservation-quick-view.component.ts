import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges
} from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';
import {
  PaymentMethod,
  ReservationDetailModel
} from '../../models/reservation.model';
import { RoomModel } from '../../models/room.model';
import { RoomsService } from '../../../features/rooms/services/rooms.service';
import {
  AddChargePayload,
  ExchangeRoomPayload,
  RecordPaymentPayload,
  ReservationsService
} from '../../../features/reservations/services/reservations.service';

@Component({
  selector: 'app-reservation-quick-view',
  templateUrl: './reservation-quick-view.component.html',
  styleUrls: ['./reservation-quick-view.component.scss']
})
export class ReservationQuickViewComponent implements OnChanges {
  @Input() reservationId: number | null = null;
  @Input() open = false;
  @Output() close = new EventEmitter<void>();
  @Output() updated = new EventEmitter<void>();

  reservation: ReservationDetailModel | null = null;
  availableRooms: RoomModel[] = [];
  isLoading = false;
  isSubmitting = false;
  errorMessage = '';
  showPaymentForm = false;
  showChargeForm = false;
  showExchangeForm = false;
  readonly paymentMethods: PaymentMethod[] = [
    'CASH',
    'CARD',
    'UPI',
    'BANK_TRANSFER',
    'BILL_TO_COMPANY',
    'ADVANCE',
    'POSTPAID'
  ];
  paymentForm: RecordPaymentPayload = {
    amount: 0,
    paymentMethod: 'CASH',
    referenceNumber: '',
    notes: ''
  };
  chargeForm: AddChargePayload = {
    description: '',
    amount: 0
  };
  exchangeForm: ExchangeRoomPayload = {
    roomId: 0,
    notes: ''
  };

  constructor(
    private readonly authService: AuthService,
    private readonly reservationsService: ReservationsService,
    private readonly roomsService: RoomsService,
    private readonly router: Router
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['open'] || changes['reservationId']) && this.open && this.reservationId) {
      this.loadReservation();
    }
  }

  get canCheckIn(): boolean {
    return this.reservation?.status === 'confirmed';
  }

  get canCheckOut(): boolean {
    return (
      this.reservation?.status === 'checked_in' &&
      (this.reservation.billToType === 'COMPANY' || this.reservation.paymentStatus === 'PAID')
    );
  }

  get canUndoCheckIn(): boolean {
    return this.reservation?.status === 'checked_in';
  }

  closePanel(): void {
    this.resetInlineForms();
    this.close.emit();
  }

  openReservationDetail(): void {
    if (!this.reservation) {
      return;
    }

    this.closePanel();
    this.router.navigate(['/reservations', this.reservation.reservationId]);
  }

  togglePaymentForm(): void {
    this.showPaymentForm = !this.showPaymentForm;
    this.showChargeForm = false;
    this.showExchangeForm = false;
  }

  toggleChargeForm(): void {
    this.showChargeForm = !this.showChargeForm;
    this.showPaymentForm = false;
    this.showExchangeForm = false;
  }

  toggleExchangeForm(): void {
    this.showExchangeForm = !this.showExchangeForm;
    this.showPaymentForm = false;
    this.showChargeForm = false;

    if (this.showExchangeForm) {
      this.loadAvailableRooms();
    }
  }

  performAction(action: 'check-in' | 'check-out' | 'undo-check-in'): void {
    const propertyId = this.authService.getSnapshot()?.propertyId;

    if (!propertyId || !this.reservationId || this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    const payload = { actedByPhone: this.authService.getSnapshot()?.phone };
    const request$ =
      action === 'check-in'
        ? this.reservationsService.checkIn(propertyId, this.reservationId, payload)
        : action === 'check-out'
          ? this.reservationsService.checkOut(propertyId, this.reservationId, payload)
          : this.reservationsService.undoCheckIn(propertyId, this.reservationId, payload);

    request$.subscribe({
      next: (reservation) => {
        this.reservation = reservation;
        this.isSubmitting = false;
        this.updated.emit();
      },
      error: (error) => {
        this.errorMessage = error?.error?.message ?? 'Unable to update reservation.';
        this.isSubmitting = false;
      }
    });
  }

  submitPayment(): void {
    const propertyId = this.authService.getSnapshot()?.propertyId;

    if (!propertyId || !this.reservationId || !this.paymentForm.amount || this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    this.reservationsService
      .recordPayment(propertyId, this.reservationId, {
        ...this.paymentForm,
        receivedByPhone: this.authService.getSnapshot()?.phone
      })
      .subscribe({
        next: (reservation) => {
          this.reservation = reservation;
          this.isSubmitting = false;
          this.showPaymentForm = false;
          this.updated.emit();
          this.paymentForm = {
            amount: 0,
            paymentMethod: reservation.paymentMethod,
            referenceNumber: '',
            notes: ''
          };
        },
        error: (error) => {
          this.errorMessage = error?.error?.message ?? 'Unable to record payment.';
          this.isSubmitting = false;
        }
      });
  }

  submitCharge(): void {
    const propertyId = this.authService.getSnapshot()?.propertyId;

    if (!propertyId || !this.reservationId || !this.chargeForm.description || !this.chargeForm.amount || this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    this.reservationsService
      .addCharge(propertyId, this.reservationId, {
        ...this.chargeForm,
        createdByPhone: this.authService.getSnapshot()?.phone
      })
      .subscribe({
        next: (reservation) => {
          this.reservation = reservation;
          this.isSubmitting = false;
          this.showChargeForm = false;
          this.updated.emit();
          this.chargeForm = { description: '', amount: 0 };
        },
        error: (error) => {
          this.errorMessage = error?.error?.message ?? 'Unable to add service charge.';
          this.isSubmitting = false;
        }
      });
  }

  submitExchange(): void {
    const propertyId = this.authService.getSnapshot()?.propertyId;

    if (!propertyId || !this.reservationId || !this.exchangeForm.roomId || this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    this.reservationsService
      .exchangeRoom(propertyId, this.reservationId, {
        ...this.exchangeForm,
        actedByPhone: this.authService.getSnapshot()?.phone
      })
      .subscribe({
        next: (reservation) => {
          this.reservation = reservation;
          this.isSubmitting = false;
          this.showExchangeForm = false;
          this.updated.emit();
        },
        error: (error) => {
          this.errorMessage = error?.error?.message ?? 'Unable to exchange room.';
          this.isSubmitting = false;
        }
      });
  }

  downloadInvoice(): void {
    if (!this.reservation) {
      return;
    }

    const reservation = this.reservation;
    const lines = [
      `Invoice for ${reservation.reservationNumber}`,
      `Guest: ${reservation.guestName}`,
      `Booking Date: ${reservation.bookingDate ?? 'NA'}`,
      `Check In: ${reservation.checkIn}`,
      `Check Out: ${reservation.checkOut}`,
      `Rooms: ${reservation.roomNumbers.join(', ')}`,
      `Bill To: ${reservation.companyName ?? reservation.guestName}`,
      `Payment Method: ${reservation.paymentMethod.replaceAll('_', ' ')}`,
      `Total: INR ${reservation.totalAmount.toFixed(2)}`,
      `Paid: INR ${reservation.paidAmount.toFixed(2)}`,
      `Balance: INR ${reservation.balanceAmount.toFixed(2)}`
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${reservation.reservationNumber}-invoice.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  private loadReservation(): void {
    const propertyId = this.authService.getSnapshot()?.propertyId;

    if (!propertyId || !this.reservationId) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.reservationsService.getReservation(propertyId, this.reservationId).subscribe({
      next: (reservation) => {
        this.reservation = reservation;
        this.paymentForm.paymentMethod = reservation.paymentMethod;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load stay detail.';
        this.isLoading = false;
      }
    });
  }

  private loadAvailableRooms(): void {
    const propertyId = this.authService.getSnapshot()?.propertyId;
    const businessDate = this.reservation?.checkIn ?? this.roomsService.getDefaultBusinessDate();

    if (!propertyId) {
      return;
    }

    this.roomsService.getRoomsViewData(propertyId, businessDate).subscribe({
      next: (roomsViewData) => {
        this.availableRooms = roomsViewData.roomTypes
          .flatMap((roomType) => roomType.rooms)
          .filter((room) => room.status === 'available');
        this.exchangeForm.roomId = this.availableRooms[0]?.roomId ?? 0;
      }
    });
  }

  private resetInlineForms(): void {
    this.showPaymentForm = false;
    this.showChargeForm = false;
    this.showExchangeForm = false;
    this.errorMessage = '';
  }
}
