import { Component, OnInit } from '@angular/core';

import {
  PropertyAccount,
  SuperAdminActivity,
  SuperAdminFeature,
  SuperAdminService
} from '../../services/super-admin.service';

@Component({
  selector: 'app-super-admin-activity-page',
  templateUrl: './activity-page.component.html',
  styleUrls: ['./activity-page.component.scss']
})
export class ActivityPageComponent implements OnInit {
  activities: SuperAdminActivity[] = [];
  properties: PropertyAccount[] = [];
  readonly features: SuperAdminFeature[];
  isLoading = true;
  errorMessage = '';

  constructor(private readonly superAdminService: SuperAdminService) {
    this.activities = this.superAdminService.getActivitiesSnapshot();
    this.properties = this.superAdminService.getPropertiesSnapshot();
    this.features = this.superAdminService.getFeatureModules();

    this.superAdminService.activities$.subscribe((activities) => {
      this.activities = activities;
    });

    this.superAdminService.properties$.subscribe((properties) => {
      this.properties = properties;
    });
  }

  ngOnInit(): void {
    this.superAdminService.loadPortfolio().subscribe({
      next: () => {
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load platform activity context from the backend.';
        this.isLoading = false;
      }
    });
  }

  get activeModuleCount(): number {
    return this.features.length;
  }

  get attentionCount(): number {
    return this.properties.filter((property) => property.status === 'attention')
      .length;
  }

  get renewalRiskCount(): number {
    return this.properties.filter(
      (property) =>
        property.subscriptionStatus === 'DUE_SOON' ||
        property.subscriptionStatus === 'OVERDUE' ||
        property.subscriptionStatus === 'SUSPENDED'
    ).length;
  }
}
