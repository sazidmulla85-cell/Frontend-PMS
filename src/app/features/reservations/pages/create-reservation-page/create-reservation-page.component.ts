import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import { CompanyModel } from '../../../../shared/models/company.model';
import { GuestDocumentType, PaymentMethod } from '../../../../shared/models/reservation.model';
import { RoomTypeModel } from '../../../../shared/models/room-type.model';
import { CompaniesService } from '../../../companies/services/companies.service';
import { RoomsService } from '../../../rooms/services/rooms.service';
import { ReservationsService } from '../../services/reservations.service';

type ReservationWorkflowMode =
  | 'standard'
  | 'multi'
  | 'group'
  | 'complimentary'
  | 'out_of_order';

@Component({
  selector: 'app-create-reservation-page',
  templateUrl: './create-reservation-page.component.html',
  styleUrls: ['./create-reservation-page.component.scss']
})
export class CreateReservationPageComponent implements OnInit {
  readonly topActions = ['Complimentary', 'Out Of Order', 'Groups', 'Clear', 'Back'];
  readonly documentTypes: GuestDocumentType[] = [
    'ID_PROOF',
    'AADHAAR',
    'PASSPORT',
    'DRIVING_LICENSE',
    'VOTER_ID',
    'PAN',
    'OTHER'
  ];
  readonly paymentModes = [
    'CASH',
    'CARD',
    'UPI',
    'BANK_TRANSFER',
    'BILL_TO_COMPANY',
    'ADVANCE',
    'POSTPAID'
  ] as const;

  roomTypes: RoomTypeModel[] = [];
  companies: CompanyModel[] = [];
  errorMessage = '';
  isSaving = false;
  workflowMode: ReservationWorkflowMode = 'standard';
  roomSelections: string[] = [''];
  pendingDocuments: Array<{
    documentType: GuestDocumentType | string;
    file: File;
  }> = [];

  formModel = {
    checkIn: new Date().toISOString().slice(0, 10),
    checkOut: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    nights: 1,
    roomType: '',
    ratePlan: 'EP',
    guests: 2,
    rooms: 1,
    groupCode: '',
    bookedBy: '',
    businessSegment: 'Walk-in',
    billTo: 'Guest',
    companyId: '',
    paymentMode: 'CASH',
    amount: 0,
    tax: 0,
    roomNo: '',
    outOfOrderReason: '',
    customerName: '',
    customerDetails: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    country: 'India',
    state: '',
    city: '',
    zip: '',
    address: '',
    specialRequest: '',
    identity: '',
    idDetail: '',
    sendPaymentLink: true,
    mealPlan: 'EP'
  };
  selectedDocumentType: GuestDocumentType | string = 'ID_PROOF';

  constructor(
    private readonly authService: AuthService,
    private readonly companiesService: CompaniesService,
    private readonly roomsService: RoomsService,
    private readonly reservationsService: ReservationsService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    const propertyId = this.authService.getSnapshot()?.propertyId;
    const params = this.route.snapshot.queryParamMap;
    const checkIn = params.get('checkIn');
    const checkOut = params.get('checkOut');
    const roomNo = params.get('roomNo');
    const roomType = params.get('roomType');
    const mode = params.get('mode');

    if (checkIn) {
      this.formModel.checkIn = checkIn;
    }

    if (checkOut) {
      this.formModel.checkOut = checkOut;
    }

    if (roomNo) {
      this.formModel.roomNo = roomNo;
    }

    if (roomType) {
      this.formModel.roomType = roomType;
    }

    this.workflowMode = normalizeWorkflowMode(mode);
    this.applyWorkflowPreset(this.workflowMode);

    this.syncNights();

    if (!propertyId) {
      this.errorMessage = 'No property is linked to the current user session.';
      return;
    }

    this.roomsService.getRoomsViewData(propertyId, this.formModel.checkIn).subscribe({
      next: (roomsViewData) => {
        this.roomTypes = roomsViewData.roomTypes;

        if (!this.formModel.roomType && this.roomTypes.length > 0) {
          this.formModel.roomType = this.roomTypes[0].name;
        }

        this.applySelectedRoomTypePricing();

        if (roomNo) {
          this.roomSelections[0] = roomNo;
        }
      },
      error: () => {
        this.errorMessage = 'Unable to load room inventory from the backend.';
      }
    });

    this.companiesService.getCompanies(propertyId).subscribe({
      next: (companies) => {
        this.companies = companies;
      }
    });
  }

  handleTopAction(action: string): void {
    if (action === 'Complimentary') {
      this.workflowMode = 'complimentary';
      this.applyWorkflowPreset(this.workflowMode);
      return;
    }

    if (action === 'Out Of Order') {
      this.workflowMode = 'out_of_order';
      this.applyWorkflowPreset(this.workflowMode);
      return;
    }

    if (action === 'Groups') {
      this.workflowMode = 'group';
      this.applyWorkflowPreset(this.workflowMode);
      return;
    }

    if (action === 'Clear') {
      this.resetForm();
    }

    if (action === 'Back') {
      this.router.navigate(['/reservations']);
    }
  }

  createReservation(): void {
    const propertyId = this.authService.getSnapshot()?.propertyId;
    const bookedByPhone = this.authService.getSnapshot()?.phone;
    const selectedRoomType = this.roomTypes.find(
      (roomType) => roomType.name === this.formModel.roomType
    );

    if (!propertyId || !bookedByPhone || !selectedRoomType?.roomTypeId) {
      this.errorMessage = 'Property context or room type data is missing.';
      return;
    }

    if (this.workflowMode === 'out_of_order') {
      const selectedRoom = selectedRoomType.rooms.find(
        (room) => room.roomNumber === this.roomSelections[0]
      );

      if (!selectedRoom?.roomId) {
        this.errorMessage = 'Choose the room to mark out of order.';
        return;
      }

      this.isSaving = true;
      this.roomsService
        .updateRoomStatus(
          propertyId,
          selectedRoom.roomId,
          'OUT_OF_ORDER',
          'CLEAN',
          this.formModel.outOfOrderReason.trim() || undefined
        )
        .subscribe({
          next: () => {
            this.isSaving = false;
            this.router.navigate(['/rooms']);
          },
          error: () => {
            this.errorMessage = 'Unable to mark the room out of order.';
            this.isSaving = false;
          }
        });
      return;
    }

    if (this.formModel.paymentMode === 'BILL_TO_COMPANY' && !this.formModel.companyId) {
      this.errorMessage = 'Select the company ledger for bill-to-company bookings.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    const normalizedRoomSelections = this.getRoomAssignments(selectedRoomType);

    this.reservationsService
      .createReservation(propertyId, {
        source: mapBusinessSegmentToSource(this.formModel.businessSegment),
        status: 'CONFIRMED',
        checkInDate: this.formModel.checkIn,
        checkOutDate: this.formModel.checkOut,
        adults: Number(this.formModel.guests),
        children: 0,
        mealPlan: this.formModel.mealPlan,
        ratePlan: this.formModel.ratePlan,
        specialRequests: this.formModel.specialRequest.trim() || undefined,
        roomAmount: Number(this.formModel.amount),
        taxAmount: Number(this.formModel.tax),
        discountAmount: 0,
        bookedByPhone,
        billToType:
          this.formModel.paymentMode === 'BILL_TO_COMPANY' || this.formModel.billTo === 'Company'
            ? 'COMPANY'
            : 'GUEST',
        paymentMethod: this.formModel.paymentMode as PaymentMethod,
        companyId: this.formModel.companyId ? Number(this.formModel.companyId) : undefined,
        complimentary: this.workflowMode === 'complimentary',
        groupBooking: this.workflowMode === 'group',
        groupCode: this.formModel.groupCode.trim() || undefined,
        guest: {
          fullName: this.formModel.customerName.trim() || 'Walk-in Guest',
          email: this.formModel.email.trim() || undefined,
          phone: this.formModel.phone.trim() || bookedByPhone,
          country: this.formModel.country.trim() || undefined,
          state: this.formModel.state.trim() || undefined,
          city: this.formModel.city.trim() || undefined,
          postalCode: this.formModel.zip.trim() || undefined,
          address: this.formModel.address.trim() || undefined,
          idType: this.formModel.identity.trim() || undefined,
          idNumber: this.formModel.idDetail.trim() || undefined,
          notes:
            this.formModel.customerDetails.trim() ||
            this.formModel.specialRequest.trim() ||
            undefined
        },
        rooms: normalizedRoomSelections.map((room) => ({
          roomTypeId: selectedRoomType.roomTypeId!,
          roomId: room?.roomId,
          nightlyRate: this.workflowMode === 'complimentary' ? 0 : Number(this.formModel.amount)
        }))
      })
      .subscribe({
        next: (reservation) => {
          const uploads = this.pendingDocuments.map((document) =>
            this.reservationsService.uploadReservationDocument(propertyId, reservation.reservationId, {
              documentType: document.documentType,
              file: document.file,
              uploadedByPhone: bookedByPhone
            })
          );

          const uploadRequest$ = uploads.length > 0 ? forkJoin(uploads) : of([]);
          uploadRequest$.subscribe({
            next: () => {
              this.isSaving = false;
              this.router.navigate(['/reservations', reservation.reservationId]);
            },
            error: (uploadError) => {
              this.errorMessage =
                uploadError?.error?.message ??
                'Reservation was created, but one or more guest documents failed to upload.';
              this.isSaving = false;
            }
          });
        },
        error: (error) => {
          this.errorMessage = error?.error?.message ?? 'Unable to create reservation in the backend.';
          this.isSaving = false;
        }
      });
  }

  get selectedRoomType(): RoomTypeModel | undefined {
    return this.roomTypes.find((roomType) => roomType.name === this.formModel.roomType);
  }

  get availableRoomsForSelectedType() {
    return this.selectedRoomType?.rooms ?? [];
  }

  get isCompanyBilling(): boolean {
    return this.formModel.paymentMode === 'BILL_TO_COMPANY' || this.formModel.billTo === 'Company';
  }

  get calculatedRoomAmount(): number {
    if (this.workflowMode === 'complimentary') {
      return 0;
    }

    return Number(this.formModel.amount) * this.formModel.nights * this.formModel.rooms;
  }

  get calculatedTaxAmount(): number {
    if (this.workflowMode === 'complimentary') {
      return 0;
    }

    return Number(this.formModel.tax) * this.formModel.nights * this.formModel.rooms;
  }

  get calculatedTotalAmount(): number {
    return this.calculatedRoomAmount + this.calculatedTaxAmount;
  }

  get pageTitle(): string {
    switch (this.workflowMode) {
      case 'multi':
        return 'Multi Reservation';
      case 'group':
        return 'Group Reservation';
      case 'complimentary':
        return 'Complimentary Reservation';
      case 'out_of_order':
        return 'Out Of Order Block';
      default:
        return 'New Reservation';
    }
  }

  onRoomCountChange(): void {
    const desiredCount = Math.max(Number(this.formModel.rooms) || 1, 1);
    this.formModel.rooms = desiredCount;
    this.roomSelections = Array.from({ length: desiredCount }, (_, index) => this.roomSelections[index] || '');
  }

  onRoomTypeChange(): void {
    this.applySelectedRoomTypePricing();
  }

  onBillToChange(): void {
    if (this.formModel.billTo === 'Company') {
      this.formModel.paymentMode = 'BILL_TO_COMPANY';
    }
  }

  onPaymentModeChange(): void {
    if (this.formModel.paymentMode === 'BILL_TO_COMPANY') {
      this.formModel.billTo = 'Company';
    }
  }

  openCompanies(): void {
    this.router.navigate(['/companies']);
  }

  onDocumentFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = input.files;

    if (!files || files.length === 0) {
      return;
    }

    Array.from(files).forEach((file) => {
      this.pendingDocuments.push({
        documentType: this.selectedDocumentType,
        file
      });
    });

    input.value = '';
  }

  removePendingDocument(index: number): void {
    this.pendingDocuments = this.pendingDocuments.filter((_, itemIndex) => itemIndex !== index);
  }

  private resetForm(): void {
    this.formModel = {
      ...this.formModel,
      customerName: '',
      customerDetails: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      gender: '',
      state: '',
      city: '',
      zip: '',
      address: '',
      specialRequest: '',
      identity: '',
      idDetail: '',
      roomNo: '',
      companyId: '',
      groupCode: '',
      outOfOrderReason: '',
      bookedBy: ''
    };
    this.workflowMode = 'standard';
    this.roomSelections = [''];
    this.pendingDocuments = [];
    this.formModel.rooms = 1;
    this.formModel.paymentMode = 'CASH';
    this.formModel.billTo = 'Guest';

    this.syncNights();
  }

  syncNights(): void {
    const [checkInYear, checkInMonth, checkInDay] = this.formModel.checkIn
      .split('-')
      .map(Number);
    const [checkOutYear, checkOutMonth, checkOutDay] = this.formModel.checkOut
      .split('-')
      .map(Number);

    const checkInDate = new Date(Date.UTC(checkInYear, checkInMonth - 1, checkInDay));
    const checkOutDate = new Date(Date.UTC(checkOutYear, checkOutMonth - 1, checkOutDay));
    const difference = Math.round(
      (checkOutDate.getTime() - checkInDate.getTime()) / (24 * 60 * 60 * 1000)
    );

    this.formModel.nights = Math.max(difference, 1);
  }

  private applyWorkflowPreset(mode: ReservationWorkflowMode): void {
    if (mode === 'complimentary') {
      this.formModel.amount = 0;
      this.formModel.tax = 0;
    }

    if (mode === 'group') {
      this.formModel.rooms = Math.max(this.formModel.rooms, 2);
      this.formModel.groupCode = this.formModel.groupCode || `GRP-${Date.now().toString().slice(-4)}`;
    }

    if (mode === 'multi') {
      this.formModel.rooms = Math.max(this.formModel.rooms, 2);
    }

    this.onRoomCountChange();
  }

  private applySelectedRoomTypePricing(): void {
    if (this.workflowMode === 'complimentary') {
      this.formModel.amount = 0;
      return;
    }

    const baseRate = this.selectedRoomType?.baseRate;
    if (typeof baseRate === 'number' && Number.isFinite(baseRate)) {
      this.formModel.amount = baseRate;
    }
  }

  private getRoomAssignments(selectedRoomType: RoomTypeModel) {
    this.onRoomCountChange();
    const selectedRooms = this.roomSelections
      .map((roomNumber) =>
        selectedRoomType.rooms.find((room) => room.roomNumber === roomNumber) ?? null
      );

    if (selectedRooms.every((room) => room === null)) {
      return Array.from({ length: Number(this.formModel.rooms) || 1 }, () => null);
    }

    return selectedRooms;
  }
}

function mapBusinessSegmentToSource(segment: string): string {
  switch (segment.toLowerCase()) {
    case 'walk-in':
      return 'WALK_IN';
    case 'corporate':
      return 'CORPORATE';
    case 'online':
      return 'ONLINE';
    default:
      return 'PMS';
  }
}

function normalizeWorkflowMode(mode: string | null): ReservationWorkflowMode {
  switch ((mode ?? '').toLowerCase()) {
    case 'multi':
      return 'multi';
    case 'group':
      return 'group';
    case 'complimentary':
      return 'complimentary';
    case 'out_of_order':
      return 'out_of_order';
    default:
      return 'standard';
  }
}
