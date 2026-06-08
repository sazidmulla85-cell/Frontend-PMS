import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { SharedModule } from '../../shared/shared.module';
import { DateHeaderComponent } from './components/date-header/date-header.component';
import { RoomGroupRowComponent } from './components/room-group-row/room-group-row.component';
import { StayBarComponent } from './components/stay-bar/stay-bar.component';
import { StayFiltersComponent } from './components/stay-filters/stay-filters.component';
import { StayGridComponent } from './components/stay-grid/stay-grid.component';
import { StayViewPageComponent } from './pages/stay-view-page/stay-view-page.component';
import { StayViewRoutingModule } from './stay-view-routing.module';

@NgModule({
  declarations: [
    StayViewPageComponent,
    StayGridComponent,
    StayBarComponent,
    RoomGroupRowComponent,
    DateHeaderComponent,
    StayFiltersComponent
  ],
  imports: [CommonModule, SharedModule, StayViewRoutingModule]
})
export class StayViewModule {}

