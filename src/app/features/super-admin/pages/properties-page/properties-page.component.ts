import { Component, OnInit } from '@angular/core';

import {
  PropertyAccount,
  PropertyHealthStatus,
  SubscriptionStatus,
  SuperAdminService
} from '../../services/super-admin.service';
import { UpdatePropertyAccountPayload } from '../../services/super-admin.service';

type PropertyFilter = 'all' | PropertyHealthStatus;

@Component({
  selector: 'app-super-admin-properties-page',
  templateUrl: './properties-page.component.html',
  styleUrls: ['./properties-page.component.scss']
})
export class PropertiesPageComponent implements OnInit {
  readonly planOptions = ['Starter', 'Growth', 'Enterprise'];
  readonly subscriptionStatuses: SubscriptionStatus[] = [
    'TRIAL',
    'ACTIVE',
    'DUE_SOON',
    'OVERDUE',
    'SUSPENDED'
  ];
  searchTerm = '';
  statusFilter: PropertyFilter = 'all';
  properties: PropertyAccount[] = [];
  selectedProperty: PropertyAccount | null = null;
  isSaving = false;
  isLoading = true;
  errorMessage = '';
  successMessage = '';
  editForm: UpdatePropertyAccountPayload = {
    ownerFullName: '',
    ownerEmail: '',
    ownerPhone: '',
    ownerPassword: '',
    propertyName: '',
    propertyEmail: '',
    propertyPhone: '',
    city: '',
    state: '',
    country: '',
    timezone: 'Asia/Kolkata',
    currencyCode: 'INR',
    subscribedRoomCount: 1,
    subscriptionPlan: 'Starter',
    subscriptionStatus: 'ACTIVE',
    subscriptionStartDate: new Date().toISOString().slice(0, 10),
    renewalDate: new Date().toISOString().slice(0, 10),
    monthlySubscriptionAmount: 9149,
    autoRenew: true,
    propertyActive: true,
    ownerActive: true
  };

  constructor(private readonly superAdminService: SuperAdminService) {
    this.properties = this.superAdminService.getPropertiesSnapshot();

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
        this.errorMessage = 'Unable to load property portfolio from the backend.';
        this.isLoading = false;
      }
    });
  }

  get filteredProperties(): PropertyAccount[] {
    return this.properties.filter((property) => {
      const matchesFilter =
        this.statusFilter === 'all' || property.status === this.statusFilter;
      const searchValue = this.searchTerm.trim().toLowerCase();

      if (searchValue.length === 0) {
        return matchesFilter;
      }

      return (
        matchesFilter &&
        [
          property.propertyName,
          property.propertyCode,
          property.ownerName,
          property.ownerPhone,
          property.ownerEmail,
          property.propertyPhone,
          property.propertyEmail,
          property.city,
          property.state,
          property.propertyActive ? 'active' : 'inactive',
          property.ownerActive ? 'owner active' : 'owner blocked'
        ]
          .join(' ')
          .toLowerCase()
          .includes(searchValue)
      );
    });
  }

  get totalSubscribedRooms(): number {
    return this.properties.reduce(
      (total, property) => total + property.subscribedRoomCount,
      0
    );
  }

  get totalLiveRooms(): number {
    return this.properties.reduce(
      (total, property) => total + property.actualRoomCount,
      0
    );
  }

  get averageSubscriptionUtilization(): number {
    if (this.totalSubscribedRooms === 0) {
      return 0;
    }

    return Math.round((this.totalLiveRooms / this.totalSubscribedRooms) * 100);
  }

  openManagePanel(property: PropertyAccount): void {
    this.selectedProperty = property;
    this.successMessage = '';
    this.errorMessage = '';
    this.editForm = {
      ownerFullName: property.ownerName,
      ownerEmail: property.ownerEmail,
      ownerPhone: property.ownerPhone,
      ownerPassword: '',
      propertyName: property.propertyName,
      propertyEmail: property.propertyEmail,
      propertyPhone: property.propertyPhone,
      city: property.city,
      state: property.state,
      country: property.country,
      timezone: property.timezone,
      currencyCode: property.currencyCode,
      subscribedRoomCount: property.subscribedRoomCount,
      subscriptionPlan: property.subscriptionPlan,
      subscriptionStatus: property.subscriptionStatus,
      subscriptionStartDate: property.subscriptionStartDate,
      renewalDate: property.renewalDate,
      monthlySubscriptionAmount: property.monthlyRecurringRevenue,
      autoRenew: property.autoRenew,
      propertyActive: property.propertyActive,
      ownerActive: property.ownerActive
    };
  }

  closeManagePanel(): void {
    this.selectedProperty = null;
    this.errorMessage = '';
    this.successMessage = '';
  }

  savePropertyAccount(): void {
    if (!this.selectedProperty || this.isSaving) {
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.superAdminService
      .updatePropertyAccount(this.selectedProperty.propertyId, this.editForm)
      .subscribe({
        next: (property) => {
          this.selectedProperty = property;
          this.openManagePanel(property);
          this.successMessage = `${property.propertyName} was updated successfully.`;
          this.isSaving = false;
        },
        error: (error) => {
          this.errorMessage =
            error?.error?.message ?? 'Unable to update property account.';
          this.isSaving = false;
        }
      });
  }

  getHealthLabel(property: PropertyAccount): string {
    switch (property.status) {
      case 'inactive':
        return 'Inactive';
      case 'onboarding':
        return 'Onboarding';
      case 'attention':
        return 'Needs attention';
      default:
        return 'Healthy';
    }
  }

  getSubscriptionStatusLabel(status: SubscriptionStatus): string {
    return status.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (value) => value.toUpperCase());
  }
}
