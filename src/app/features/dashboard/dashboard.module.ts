import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { SharedModule } from '../../shared/shared.module';
import { ArrivalChartComponent } from './components/arrival-chart/arrival-chart.component';
import { OccupancyCardComponent } from './components/occupancy-card/occupancy-card.component';
import { RevenueCardComponent } from './components/revenue-card/revenue-card.component';
import { RoomStatusChartComponent } from './components/room-status-chart/room-status-chart.component';
import { DashboardRoutingModule } from './dashboard-routing.module';
import { DashboardPageComponent } from './pages/dashboard-page/dashboard-page.component';

@NgModule({
  declarations: [
    DashboardPageComponent,
    OccupancyCardComponent,
    RevenueCardComponent,
    ArrivalChartComponent,
    RoomStatusChartComponent
  ],
  imports: [CommonModule, SharedModule, DashboardRoutingModule]
})
export class DashboardModule {}

