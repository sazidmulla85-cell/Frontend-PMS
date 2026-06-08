import { Component, OnInit } from '@angular/core';

import { AppSession, AuthService } from '../../../../core/auth/auth.service';
import {
  DashboardResponse,
  DashboardService,
  ReservationMovementItem,
  TrendPoint
} from '../../services/dashboard.service';

@Component({
  selector: 'app-dashboard-page',
  templateUrl: './dashboard-page.component.html',
  styleUrls: ['./dashboard-page.component.scss']
})
export class DashboardPageComponent implements OnInit {
  session: AppSession | null = null;
  dashboard: DashboardResponse | null = null;
  isLoading = true;
  errorMessage = '';

  constructor(
    private readonly authService: AuthService,
    private readonly dashboardService: DashboardService
  ) {}

  ngOnInit(): void {
    this.session = this.authService.getSnapshot();

    if (!this.session?.propertyId) {
      this.isLoading = false;
      this.errorMessage = 'No property is linked to the current user session.';
      return;
    }

    this.dashboardService.getDashboard(this.session.propertyId).subscribe({
      next: (dashboard) => {
        this.dashboard = dashboard;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage =
          'Unable to load dashboard data from the backend. Check the API base URL and make sure the backend service is reachable.';
        this.isLoading = false;
      }
    });
  }

  get topMetrics(): Array<{
    label: string;
    value: string;
    note: string;
    tone: 'default' | 'success' | 'warning' | 'accent';
  }> {
    if (!this.dashboard) {
      return [];
    }

    return [
      {
        label: 'Occupancy',
        value: `${this.dashboard.occupancyPercent.toFixed(1)}%`,
        note: `${this.dashboard.occupied} occupied of ${this.dashboard.roomStatus.sellableRooms} sellable rooms`,
        tone: 'success'
      },
      {
        label: 'ADR Today',
        value: this.formatCurrency(this.dashboard.adrToday),
        note: 'Average room revenue across sold rooms for the business date',
        tone: 'accent'
      },
      {
        label: 'Revenue Today',
        value: this.formatCurrency(this.dashboard.revenue.revenueToday),
        note: 'Payments collected today',
        tone: 'default'
      },
      {
        label: 'Monthly Revenue',
        value: this.formatCurrency(this.dashboard.revenue.monthlyRevenue),
        note: 'Payments collected this month',
        tone: 'accent'
      },
      {
        label: 'Available Rooms',
        value: `${this.dashboard.roomStatus.available}`,
        note: 'Rooms ready to sell after operational blocks',
        tone: 'success'
      },
      {
        label: 'In-House Guests',
        value: `${this.dashboard.guests}`,
        note: `${this.dashboard.inHouse} checked-in reservations currently staying`,
        tone: 'default'
      }
    ];
  }

  get operationsCards(): Array<{
    label: string;
    value: number;
    helper: string;
  }> {
    if (!this.dashboard) {
      return [];
    }

    return [
      { label: 'Arrivals Today', value: this.dashboard.arrivalsToday, helper: `${this.dashboard.dueIn} due in` },
      { label: 'Departures Today', value: this.dashboard.departuresToday, helper: `${this.dashboard.dueOut} due out` },
      { label: 'No Shows', value: this.dashboard.noShowCount, helper: 'Reservations missed on check-in date' },
      { label: 'Cancelled', value: this.dashboard.cancellationCount, helper: 'Future bookings currently cancelled' }
    ];
  }

  get roomStatusCards(): Array<{
    label: string;
    value: number;
    tone: string;
  }> {
    if (!this.dashboard) {
      return [];
    }

    return [
      { label: 'Available', value: this.dashboard.roomStatus.available, tone: 'available' },
      { label: 'Assigned', value: this.dashboard.roomStatus.assigned, tone: 'assigned' },
      { label: 'Checked In', value: this.dashboard.roomStatus.checkedIn, tone: 'checked-in' },
      { label: 'Checking Out', value: this.dashboard.roomStatus.checkingOut, tone: 'checking-out' },
      { label: 'Maintenance', value: this.dashboard.roomStatus.maintenance, tone: 'maintenance' },
      { label: 'Out Of Order', value: this.dashboard.roomStatus.outOfOrder, tone: 'out-of-order' }
    ];
  }

  get maxArrivalTrend(): number {
    return Math.max(...(this.dashboard?.arrivalTrend.map((item) => item.value) ?? [0]), 1);
  }

  get maxOccupancyTrend(): number {
    return Math.max(...(this.dashboard?.occupancyTrend.map((item) => item.value) ?? [0]), 1);
  }

  get unpaidCount(): number {
    return this.dashboard?.unpaidReservations.length ?? 0;
  }

  get subscriptionAlert(): {
    tone: 'warning' | 'danger';
    title: string;
    message: string;
  } | null {
    if (!this.session?.propertyId) {
      return null;
    }

    if (this.session.propertyActive === false || this.session.subscriptionStatus === 'SUSPENDED') {
      return {
        tone: 'danger',
        title: 'Subscription suspended',
        message:
          'Operational PMS modules are locked for this property. Use this dashboard to review status and contact the platform admin to reactivate access.'
      };
    }

    if (this.session.subscriptionStatus === 'OVERDUE') {
      return {
        tone: 'danger',
        title: 'Subscription overdue',
        message: `Billing renewal was due on ${this.formatDate(
          this.session.renewalDate
        )}. PMS access is still available for now, but this property is at immediate renewal risk.`
      };
    }

    if (this.session.subscriptionStatus === 'DUE_SOON') {
      return {
        tone: 'warning',
        title: 'Renewal due soon',
        message: `This property renews on ${this.formatDate(
          this.session.renewalDate
        )}. Operations continue normally, but billing follow-up is recommended.`
      };
    }

    return null;
  }

  trackByReservation(index: number, item: ReservationMovementItem): number {
    return item.reservationId ?? index;
  }

  trackByTrend(index: number, item: TrendPoint): string {
    return item.date ?? String(index);
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value ?? 0);
  }

  private formatDate(value: string | null | undefined): string {
    if (!value) {
      return 'the upcoming renewal date';
    }

    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(new Date(value));
  }
}
