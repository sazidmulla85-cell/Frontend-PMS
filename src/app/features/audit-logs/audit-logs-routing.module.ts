import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AuditLogsPageComponent } from './pages/audit-logs-page/audit-logs-page.component';

const routes: Routes = [{ path: '', component: AuditLogsPageComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AuditLogsRoutingModule {}

