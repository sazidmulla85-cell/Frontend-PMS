import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AuditLogsPageComponent } from './pages/audit-logs-page/audit-logs-page.component';
import { AuditLogsRoutingModule } from './audit-logs-routing.module';

@NgModule({
  declarations: [AuditLogsPageComponent],
  imports: [CommonModule, FormsModule, AuditLogsRoutingModule]
})
export class AuditLogsModule {}
