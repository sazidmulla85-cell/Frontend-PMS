import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { SharedModule } from '../../shared/shared.module';
import { RoomCardComponent } from './components/room-card/room-card.component';
import { RoomGroupComponent } from './components/room-group/room-group.component';
import { RoomStatusActionsComponent } from './components/room-status-actions/room-status-actions.component';
import { RoomsViewPageComponent } from './pages/rooms-view-page/rooms-view-page.component';
import { RoomsRoutingModule } from './rooms-routing.module';

@NgModule({
  declarations: [
    RoomsViewPageComponent,
    RoomCardComponent,
    RoomGroupComponent,
    RoomStatusActionsComponent
  ],
  imports: [CommonModule, FormsModule, SharedModule, RoomsRoutingModule]
})
export class RoomsModule {}
