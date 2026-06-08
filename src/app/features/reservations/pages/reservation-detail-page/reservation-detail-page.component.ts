import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { AuthService } from '../../../../core/auth/auth.service';
import {
  GuestDocumentType,
  PaymentMethod,
  ReservationDetailModel
} from '../../../../shared/models/reservation.model';
import {
  RecordPaymentPayload,
  ReservationsService,
  UploadReservationDocumentPayload
} from '../../services/reservations.service';

@Component({
  selector: 'app-reservation-detail-page',
  templateUrl: './reservation-detail-page.component.html',
  styleUrls: ['./reservation-detail-page.component.scss']
})
export class ReservationDetailPageComponent implements OnInit {
  reservation: ReservationDetailModel | null = null;
  errorMessage = '';
  isLoading = true;
  isSubmitting = false;
  showPaymentForm = false;
  readonly paymentMethods: PaymentMethod[] = [
    'CASH',
    'CARD',
    'UPI',
    'BANK_TRANSFER',
    'BILL_TO_COMPANY',
    'ADVANCE',
    'POSTPAID'
  ];
  readonly documentTypes: GuestDocumentType[] = [
    'ID_PROOF',
    'AADHAAR',
    'PASSPORT',
    'DRIVING_LICENSE',
    'VOTER_ID',
    'PAN',
    'OTHER'
  ];
  paymentForm: Pick<
    RecordPaymentPayload,
    'amount' | 'paymentMethod' | 'referenceNumber' | 'notes'
  > = {
    amount: 0,
    paymentMethod: 'CASH',
    referenceNumber: '',
    notes: ''
  };
  documentForm: Pick<UploadReservationDocumentPayload, 'documentType'> = {
    documentType: 'ID_PROOF'
  };
  selectedDocumentFile: File | null = null;

  constructor(
    private readonly authService: AuthService,
    private readonly reservationsService: ReservationsService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    const reservationId = Number(this.route.snapshot.paramMap.get('id'));

    if (Number.isNaN(reservationId)) {
      this.errorMessage = 'Reservation context is missing.';
      this.isLoading = false;
      return;
    }

    this.loadReservation(reservationId);
  }

  goBack(): void {
    this.router.navigate(['/reservations']);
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

  get canCancel(): boolean {
    return this.reservation?.status === 'confirmed';
  }

  get canMarkNoShow(): boolean {
    return this.reservation?.status === 'confirmed';
  }

  togglePaymentForm(): void {
    this.showPaymentForm = !this.showPaymentForm;

    if (!this.showPaymentForm) {
      this.resetPaymentForm();
    }
  }

  onDocumentSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedDocumentFile = input.files?.[0] ?? null;
  }

  performAction(action: 'check-in' | 'check-out' | 'cancel' | 'no-show'): void {
    const session = this.authService.getSnapshot();
    const propertyId = session?.propertyId;
    const reservationId = this.reservation?.reservationId;

    if (!propertyId || !reservationId || this.isSubmitting) {
      return;
    }

    const confirmationMessages: Record<typeof action, string> = {
      'check-in': 'Check in this reservation now?',
      'check-out': 'Check out this reservation now?',
      cancel: 'Cancel this reservation?',
      'no-show': 'Mark this reservation as no-show?'
    };

    if (!window.confirm(confirmationMessages[action])) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    const payload = { actedByPhone: session.phone };
    const request$ =
      action === 'check-in'
        ? this.reservationsService.checkIn(propertyId, reservationId, payload)
        : action === 'check-out'
          ? this.reservationsService.checkOut(propertyId, reservationId, payload)
          : action === 'cancel'
            ? this.reservationsService.cancelReservation(propertyId, reservationId, payload)
            : this.reservationsService.markNoShow(propertyId, reservationId, payload);

    request$.subscribe({
      next: (reservation) => {
        this.reservation = reservation;
        this.isSubmitting = false;
      },
      error: (error) => {
        this.errorMessage =
          error?.error?.message ?? 'Unable to update reservation status.';
        this.isSubmitting = false;
      }
    });
  }

  submitPayment(): void {
    const session = this.authService.getSnapshot();
    const propertyId = session?.propertyId;
    const reservationId = this.reservation?.reservationId;

    if (!propertyId || !reservationId || this.isSubmitting) {
      return;
    }

    if (!this.paymentForm.amount || this.paymentForm.amount <= 0) {
      this.errorMessage = 'Enter a valid payment amount.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    this.reservationsService
      .recordPayment(propertyId, reservationId, {
        amount: this.paymentForm.amount,
        paymentMethod: this.paymentForm.paymentMethod,
        referenceNumber: this.paymentForm.referenceNumber || undefined,
        notes: this.paymentForm.notes || undefined,
        receivedByPhone: session.phone
      })
      .subscribe({
        next: (reservation) => {
          this.reservation = reservation;
          this.isSubmitting = false;
          this.showPaymentForm = false;
          this.resetPaymentForm();
        },
        error: (error) => {
          this.errorMessage =
            error?.error?.message ?? 'Unable to record payment.';
          this.isSubmitting = false;
        }
      });
  }

  submitDocument(): void {
    const session = this.authService.getSnapshot();
    const propertyId = session?.propertyId;
    const reservationId = this.reservation?.reservationId;

    if (!propertyId || !reservationId || !this.selectedDocumentFile || this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    this.reservationsService
      .uploadReservationDocument(propertyId, reservationId, {
        documentType: this.documentForm.documentType,
        file: this.selectedDocumentFile,
        uploadedByPhone: session.phone
      })
      .subscribe({
        next: (document) => {
          if (this.reservation) {
            this.reservation = {
              ...this.reservation,
              documents: [document, ...this.reservation.documents]
            };
          }
          this.selectedDocumentFile = null;
          this.isSubmitting = false;
        },
        error: (error) => {
          this.errorMessage =
            error?.error?.message ?? 'Unable to upload guest document.';
          this.isSubmitting = false;
        }
      });
  }

  openDocument(downloadUrl: string): void {
    window.open(this.reservationsService.getDocumentDownloadUrl(downloadUrl), '_blank');
  }

  private loadReservation(reservationId: number): void {
    const propertyId = this.authService.getSnapshot()?.propertyId;

    if (!propertyId) {
      this.errorMessage = 'Reservation context is missing.';
      this.isLoading = false;
      return;
    }

    this.reservationsService.getReservation(propertyId, reservationId).subscribe({
      next: (reservation) => {
        this.reservation = reservation;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load reservation detail from the backend.';
        this.isLoading = false;
      }
    });
  }

  private resetPaymentForm(): void {
    this.paymentForm = {
      amount: 0,
      paymentMethod: 'CASH',
      referenceNumber: '',
      notes: ''
    };
  }
}
