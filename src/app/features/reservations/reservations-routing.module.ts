import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { CreateReservationPageComponent } from './pages/create-reservation-page/create-reservation-page.component';
import { ReservationDetailPageComponent } from './pages/reservation-detail-page/reservation-detail-page.component';
import { ReservationListPageComponent } from './pages/reservation-list-page/reservation-list-page.component';

const routes: Routes = [
  { path: '', component: ReservationListPageComponent },
  { path: 'create', component: CreateReservationPageComponent },
  { path: ':id', component: ReservationDetailPageComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReservationsRoutingModule {}

