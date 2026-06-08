import { Component, OnInit } from '@angular/core';

import { PlatformReport, SuperAdminService } from '../../services/super-admin.service';

@Component({
  selector: 'app-super-admin-reports-page',
  templateUrl: './reports-page.component.html',
  styleUrls: ['./reports-page.component.scss']
})
export class ReportsPageComponent implements OnInit {
  report: PlatformReport;
  isLoading = true;
  errorMessage = '';

  constructor(private readonly superAdminService: SuperAdminService) {
    this.report = this.superAdminService.getReportsSnapshot();
    this.superAdminService.reports$.subscribe((report) => {
      this.report = report;
    });
  }

  ngOnInit(): void {
    this.superAdminService.loadReports().subscribe({
      next: () => {
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load platform reports.';
        this.isLoading = false;
      }
    });
  }
}
