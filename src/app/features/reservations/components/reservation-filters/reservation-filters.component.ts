import { Component, EventEmitter, Input, Output } from '@angular/core';

import {
  ReservationFilterOptionItem,
  ReservationFilters
} from '../../../../shared/models/reservation.model';

@Component({
  selector: 'app-reservation-filters',
  templateUrl: './reservation-filters.component.html',
  styleUrls: ['./reservation-filters.component.scss']
})
export class ReservationFiltersComponent {
  @Input() filters!: ReservationFilters;
  @Input() filterOptions: ReservationFilterOptionItem[] = [];

  @Output() apply = new EventEmitter<void>();
  @Output() download = new EventEmitter<void>();
  @Output() upload = new EventEmitter<void>();
}
