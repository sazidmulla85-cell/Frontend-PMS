import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog.component';
import { DataTableComponent } from './components/data-table/data-table.component';
import { DateFilterComponent } from './components/date-filter/date-filter.component';
import { ModalComponent } from './components/modal/modal.component';
import { ReservationQuickViewComponent } from './components/reservation-quick-view/reservation-quick-view.component';
import { StatCardComponent } from './components/stat-card/stat-card.component';
import { StatusBadgeComponent } from './components/status-badge/status-badge.component';

@NgModule({
  declarations: [
    ConfirmDialogComponent,
    DataTableComponent,
    DateFilterComponent,
    ModalComponent,
    ReservationQuickViewComponent,
    StatCardComponent,
    StatusBadgeComponent
  ],
  imports: [CommonModule, FormsModule],
  exports: [
    ConfirmDialogComponent,
    DataTableComponent,
    DateFilterComponent,
    ModalComponent,
    ReservationQuickViewComponent,
    StatCardComponent,
    StatusBadgeComponent
  ]
})
export class SharedModule {}
