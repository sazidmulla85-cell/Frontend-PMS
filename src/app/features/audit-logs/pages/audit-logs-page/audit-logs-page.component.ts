import { Component, OnInit } from '@angular/core';

import { AuthService } from '../../../../core/auth/auth.service';
import { AuditLogItem, AuditLogsService } from '../../services/audit-logs.service';

@Component({
  selector: 'app-audit-logs-page',
  templateUrl: './audit-logs-page.component.html',
  styleUrls: ['./audit-logs-page.component.scss']
})
export class AuditLogsPageComponent implements OnInit {
  logs: AuditLogItem[] = [];
  filteredLogs: AuditLogItem[] = [];
  search = '';
  moduleFilter = 'ALL';
  actionFilter = 'ALL';
  errorMessage = '';
  isLoading = true;

  constructor(
    private readonly authService: AuthService,
    private readonly auditLogsService: AuditLogsService
  ) {}

  ngOnInit(): void {
    const propertyId = this.authService.getSnapshot()?.propertyId;

    if (!propertyId) {
      this.isLoading = false;
      this.errorMessage = 'No property is linked to the current user session.';
      return;
    }

    this.auditLogsService.getAuditLogs(propertyId).subscribe({
      next: (logs) => {
        this.logs = logs;
        this.applyFilters();
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load audit logs from the backend.';
        this.isLoading = false;
      }
    });
  }

  get modules(): string[] {
    return ['ALL', ...new Set(this.logs.map((log) => log.module))];
  }

  get actions(): string[] {
    return ['ALL', ...new Set(this.logs.map((log) => log.action))];
  }

  get recentCount(): number {
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    return this.logs.filter((log) => new Date(log.createdAt).getTime() >= oneDayAgo).length;
  }

  applyFilters(): void {
    const normalizedSearch = this.search.trim().toLowerCase();

    this.filteredLogs = this.logs.filter((log) => {
      const matchesModule = this.moduleFilter === 'ALL' || log.module === this.moduleFilter;
      const matchesAction = this.actionFilter === 'ALL' || log.action === this.actionFilter;
      const matchesSearch =
        normalizedSearch.length === 0 ||
        log.description.toLowerCase().includes(normalizedSearch) ||
        log.actorName.toLowerCase().includes(normalizedSearch) ||
        log.entityType.toLowerCase().includes(normalizedSearch) ||
        log.entityId.toLowerCase().includes(normalizedSearch);

      return matchesModule && matchesAction && matchesSearch;
    });
  }
}
