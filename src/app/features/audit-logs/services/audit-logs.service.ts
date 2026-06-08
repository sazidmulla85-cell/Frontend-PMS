import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';

import { APP_CONFIG } from '../../../core/config/app.config';

export interface AuditLogItem {
  auditLogId: number;
  module: string;
  action: string;
  entityType: string;
  entityId: string;
  description: string;
  actorName: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuditLogsService {
  constructor(private readonly http: HttpClient) {}

  getAuditLogs(propertyId: number): Observable<AuditLogItem[]> {
    return this.http
      .get<AuditLogItem[]>(`${APP_CONFIG.apiBaseUrl}/properties/${propertyId}/audit-logs`)
      .pipe(
        map((logs) =>
          logs.map((log) => ({
            ...log,
            module: log.module.replace('_', ' '),
            action: log.action.replace('_', ' ')
          }))
        )
      );
  }
}
