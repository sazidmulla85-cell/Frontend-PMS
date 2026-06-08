import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { StayViewPageComponent } from './pages/stay-view-page/stay-view-page.component';

const routes: Routes = [{ path: '', component: StayViewPageComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StayViewRoutingModule {}

