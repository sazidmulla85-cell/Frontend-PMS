import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { APP_CONFIG } from '../../../core/config/app.config';

export interface ReservationMovementItem {
  reservationId: number;
  reservationNumber: string;
  guestName: string;
  roomNumbers: string;
  date: string;
  status: string;
  paymentStatus: string;
  balanceAmount: number;
}

export interface RoomStatusSummary {
  totalRooms: number;
  sellableRooms: number;
  available: number;
  assigned: number;
  checkedIn: number;
  checkingOut: number;
  maintenance: number;
  outOfOrder: number;
}

export interface RevenueSnapshot {
  revenueToday: number;
  monthlyRevenue: number;
  outstandingBalance: number;
  pendingPayments: number;
  partialPayments: number;
  paidReservations: number;
}

export interface TrendPoint {
  date: string;
  label: string;
  value: number;
}

export interface ActivityItem {
  auditLogId: number;
  module: string;
  action: string;
  description: string;
  actorName: string;
  createdAt: string;
}

export interface DashboardResponse {
  propertyId: number;
  propertyName: string;
  businessDate: string;
  guests: number;
  occupied: number;
  available: number;
  maintenance: number;
  complimentary: number;
  occupancyPercent: number;
  adrToday: number;
  revparToday: number;
  arrivalsToday: number;
  departuresToday: number;
  dueIn: number;
  dueOut: number;
  inHouse: number;
  noShowCount: number;
  cancellationCount: number;
  roomStatus: RoomStatusSummary;
  revenue: RevenueSnapshot;
  arrivalTrend: TrendPoint[];
  occupancyTrend: TrendPoint[];
  arrivals: ReservationMovementItem[];
  departures: ReservationMovementItem[];
  upcomingReservations: ReservationMovementItem[];
  unpaidReservations: ReservationMovementItem[];
  recentActivity: ActivityItem[];
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  constructor(private readonly http: HttpClient) {}

  getDashboard(propertyId: number): Observable<DashboardResponse> {
    return this.http.get<DashboardResponse>(
      `${APP_CONFIG.apiBaseUrl}/properties/${propertyId}/dashboard`
    );
  }
}
