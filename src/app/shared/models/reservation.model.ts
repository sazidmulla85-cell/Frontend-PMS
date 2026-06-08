export type ReservationStatus =
  | 'confirmed'
  | 'checked_in'
  | 'checked_out'
  | 'cancelled'
  | 'no_show';

export type PaymentMethod =
  | 'CASH'
  | 'CARD'
  | 'UPI'
  | 'BANK_TRANSFER'
  | 'BILL_TO_COMPANY'
  | 'ADVANCE'
  | 'POSTPAID';

export type BillToType = 'GUEST' | 'COMPANY';

export type GuestDocumentType =
  | 'ID_PROOF'
  | 'AADHAAR'
  | 'PASSPORT'
  | 'DRIVING_LICENSE'
  | 'VOTER_ID'
  | 'PAN'
  | 'OTHER';

export type ReservationFilterOption =
  | 'checkInDate'
  | 'checkOutDate'
  | 'guestName'
  | 'reservationNumber';

export interface ReservationListItem {
  reservationId: number;
  reservationNumber: string;
  guestName: string;
  checkIn: string;
  checkOut: string;
  source: string;
  rooms: number;
  nights: number;
  amount: number;
  paymentStatus: string;
  companyName?: string | null;
  complimentary?: boolean;
  groupBooking?: boolean;
  roomNumbers: string[];
  status: ReservationStatus;
}

export interface ReservationFilters {
  fromDate: string;
  toDate: string;
  filterBy: ReservationFilterOption;
  search: string;
  showCancelled: boolean;
}

export interface ReservationFilterOptionItem {
  label: string;
  value: ReservationFilterOption;
}

export interface ReservationDetailModel {
  reservationId: number;
  reservationNumber: string;
  guestName: string;
  guestPhone: string;
  guestEmail?: string | null;
  bookingDate?: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  status: ReservationStatus;
  source: string;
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
  roomAssignments: Array<{
    roomId?: number | null;
    roomNumber: string;
    roomTypeName: string;
    nightlyRate: number;
  }>;
  payments: Array<{
    paymentId: number;
    amount: number;
    paymentMethod: string;
    status: string;
    referenceNumber?: string | null;
    paymentDate: string;
  }>;
  charges: Array<{
    chargeId: number;
    description: string;
    amount: number;
    chargeDate: string;
  }>;
  documents: Array<{
    documentId: number;
    guestId: number;
    guestName: string;
    documentType: GuestDocumentType | string;
    fileName: string;
    contentType: string;
    fileSize: number;
    uploadedAt: string;
    downloadUrl: string;
  }>;
}
