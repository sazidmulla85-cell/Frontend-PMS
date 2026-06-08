import { Component, EventEmitter, Input, Output } from '@angular/core';

import { RoomsViewModel } from '../../../../shared/models/room-type.model';

@Component({
  selector: 'app-room-status-actions',
  templateUrl: './room-status-actions.component.html',
  styleUrls: ['./room-status-actions.component.scss']
})
export class RoomStatusActionsComponent {
  @Input() summary!: RoomsViewModel['summary'];
  @Input() businessDate = '';
  @Output() businessDateChange = new EventEmitter<string>();
  @Output() navigateDate = new EventEmitter<number>();
  @Output() jumpToToday = new EventEmitter<void>();
}
