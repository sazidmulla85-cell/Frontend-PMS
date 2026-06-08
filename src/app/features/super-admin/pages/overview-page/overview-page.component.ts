import { Component, OnInit } from '@angular/core';

import {
  PropertyAccount,
  SuperAdminActivity,
  SuperAdminFeature,
  SuperAdminOverview,
  SuperAdminService
} from '../../services/super-admin.service';

@Component({
  selector: 'app-super-admin-overview-page',
  templateUrl: './overview-page.component.html',
  styleUrls: ['./overview-page.component.scss']
})
export class OverviewPageComponent implements OnInit {
  overview!: SuperAdminOverview;
  properties: PropertyAccount[] = [];
  activities: SuperAdminActivity[] = [];
  readonly featureModules: SuperAdminFeature[];
  isLoading = true;
  errorMessage = '';

  constructor(private readonly superAdminService: SuperAdminService) {
    this.overview = this.superAdminService.getOverviewSnapshot();
    this.properties = this.superAdminService.getPropertiesSnapshot();
    this.activities = this.superAdminService.getActivitiesSnapshot();
    this.featureModules = this.superAdminService.getFeatureModules();

    this.superAdminService.properties$.subscribe((properties) => {
      this.properties = properties;
      this.overview = this.superAdminService.getOverviewSnapshot();
    });

    this.superAdminService.activities$.subscribe((activities) => {
      this.activities = activities;
    });
  }

  ngOnInit(): void {
    this.superAdminService.loadPortfolio().subscribe({
      next: () => {
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load super admin overview from the backend.';
        this.isLoading = false;
      }
    });
  }

  get topProperties(): PropertyAccount[] {
    return this.properties.slice(0, 3);
  }

  get attentionProperties(): PropertyAccount[] {
    return this.properties.filter((property) => property.status !== 'active');
  }
}
