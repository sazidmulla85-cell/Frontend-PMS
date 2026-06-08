import { Component, EventEmitter, Input, Output } from '@angular/core';

import { ReservationListItem } from '../../../../shared/models/reservation.model';

@Component({
  selector: 'app-reservation-table',
  templateUrl: './reservation-table.component.html',
  styleUrls: ['./reservation-table.component.scss']
})
export class ReservationTableComponent {
  @Input() reservations: ReservationListItem[] = [];
  @Output() viewReservation = new EventEmitter<number>();
}
