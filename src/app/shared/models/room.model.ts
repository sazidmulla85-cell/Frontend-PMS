export type RoomStatus =
  | 'assigned'
  | 'checked_in'
  | 'checking_out'
  | 'maintenance'
  | 'out_of_order'
  | 'available';

export interface RoomModel {
  roomId?: number;
  reservationId?: number;
  roomNumber: string;
  status: RoomStatus;
  guestName?: string;
  reservationNumber?: string;
  checkInDate?: string;
  checkOutDate?: string;
  indicator?: string;
  housekeepingStatus?: string;
}
