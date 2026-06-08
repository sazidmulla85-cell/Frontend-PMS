import { RoomModel } from './room.model';

export interface RoomTypeSummaryModel {
  guests: number;
  assigned: number;
  checkedIn: number;
  checkingOut: number;
  available: number;
  maintenance: number;
  outOfOrder: number;
}

export interface RoomTypeModel {
  roomTypeId?: number;
  name: string;
  baseRate?: number;
  summary: RoomTypeSummaryModel;
  rooms: RoomModel[];
}

export interface RoomsViewModel {
  summary: RoomTypeSummaryModel;
  businessDate: string;
  roomTypes: RoomTypeModel[];
}
