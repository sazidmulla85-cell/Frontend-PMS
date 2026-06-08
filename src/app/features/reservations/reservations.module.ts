import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { SharedModule } from '../../shared/shared.module';
import { FolioSummaryComponent } from './components/folio-summary/folio-summary.component';
import { GuestFormComponent } from './components/guest-form/guest-form.component';
import { ReservationFiltersComponent } from './components/reservation-filters/reservation-filters.component';
import { ReservationFormComponent } from './components/reservation-form/reservation-form.component';
import { ReservationTableComponent } from './components/reservation-table/reservation-table.component';
import { RoomAssignmentPanelComponent } from './components/room-assignment-panel/room-assignment-panel.component';
import { CreateReservationPageComponent } from './pages/create-reservation-page/create-reservation-page.component';
import { ReservationDetailPageComponent } from './pages/reservation-detail-page/reservation-detail-page.component';
import { ReservationListPageComponent } from './pages/reservation-list-page/reservation-list-page.component';
import { ReservationsRoutingModule } from './reservations-routing.module';

@NgModule({
  declarations: [
    ReservationListPageComponent,
    CreateReservationPageComponent,
    ReservationDetailPageComponent,
    ReservationFiltersComponent,
    ReservationTableComponent,
    ReservationFormComponent,
    GuestFormComponent,
    RoomAssignmentPanelComponent,
    FolioSummaryComponent
  ],
  imports: [CommonModule, FormsModule, SharedModule, ReservationsRoutingModule]
})
export class ReservationsModule {}
