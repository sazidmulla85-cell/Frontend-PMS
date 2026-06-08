import { Component, EventEmitter, Input, Output } from '@angular/core';

import { RoomModel } from '../../../../shared/models/room.model';

@Component({
  selector: 'app-room-card',
  templateUrl: './room-card.component.html',
  styleUrls: ['./room-card.component.scss']
})
export class RoomCardComponent {
  @Input() room!: RoomModel;
  @Output() guestClick = new EventEmitter<number>();
  @Output() cleanRequested = new EventEmitter<RoomModel>();

  openGuest(): void {
    if (this.room.reservationId) {
      this.guestClick.emit(this.room.reservationId);
    }
  }

  requestClean(): void {
    this.cleanRequested.emit(this.room);
  }
}
