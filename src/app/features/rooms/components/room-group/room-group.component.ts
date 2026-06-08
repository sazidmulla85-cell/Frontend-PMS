import { Component, EventEmitter, Input, Output } from '@angular/core';

import { RoomTypeModel } from '../../../../shared/models/room-type.model';

@Component({
  selector: 'app-room-group',
  templateUrl: './room-group.component.html',
  styleUrls: ['./room-group.component.scss']
})
export class RoomGroupComponent {
  @Input() roomType!: RoomTypeModel;
  @Output() guestClick = new EventEmitter<number>();
  @Output() cleanRequested = new EventEmitter<number | undefined>();
}
