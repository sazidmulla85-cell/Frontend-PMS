import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { RoomsViewPageComponent } from './pages/rooms-view-page/rooms-view-page.component';

const routes: Routes = [{ path: '', component: RoomsViewPageComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RoomsRoutingModule {}

