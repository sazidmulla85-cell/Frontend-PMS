import { Component } from '@angular/core';

import {
  CreatePropertyAccountPayload,
  PropertyAccount,
  SuperAdminFeature,
  SuperAdminService
} from '../../services/super-admin.service';

interface EditableRoomType {
  name: string;
  code: string;
  baseOccupancy: number;
  maxOccupancy: number;
  baseRate: number;
  roomNumbers: string;
}

@Component({
  selector: 'app-super-admin-onboarding-page',
  templateUrl: './onboarding-page.component.html',
  styleUrls: ['./onboarding-page.component.scss']
})
export class OnboardingPageComponent {
  readonly features: SuperAdminFeature[];

  form: CreatePropertyAccountPayload = {
    organizationName: 'The White House Hospitality',
    legalName: 'The White House Hospitality Private Limited',
    ownerFullName: 'Rhea Thomas',
    ownerEmail: 'rhea@whitehousehotel.local',
    ownerPhone: '9000011122',
    ownerPassword: 'welcome123',
    propertyName: 'The White House',
    propertyCode: 'TWH',
    propertyEmail: 'frontdesk@whitehousehotel.local',
    propertyPhone: '07552223344',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    country: 'India',
    timezone: 'Asia/Kolkata',
    currencyCode: 'INR',
    subscribedRoomCount: 28,
    roomTypes: []
  };

  roomTypes: EditableRoomType[] = [
    {
      name: 'Premium King',
      code: 'PKG',
      baseOccupancy: 2,
      maxOccupancy: 3,
      baseRate: 3400,
      roomNumbers: '301, 302, 303, 305, 306, 307, 308, 309'
    },
    {
      name: 'Executive Suite',
      code: 'ESU',
      baseOccupancy: 2,
      maxOccupancy: 4,
      baseRate: 5200,
      roomNumbers: '401, 402, 403, 404, 405, 406'
    }
  ];

  errorMessage = '';
  createdProperty: PropertyAccount | null = null;
  isSaving = false;

  constructor(private readonly superAdminService: SuperAdminService) {
    this.features = this.superAdminService.getFeatureModules();
  }

  get draftedRoomCount(): number {
    return this.roomTypes.reduce(
      (total, roomType) => total + this.toRoomNumberArray(roomType.roomNumbers).length,
      0
    );
  }

  get estimatedRevenue(): number {
    return this.superAdminService.calculateMonthlyRecurringRevenue(
      this.form.subscribedRoomCount
    );
  }

  addRoomType(): void {
    this.roomTypes = [
      ...this.roomTypes,
      {
        name: '',
        code: '',
        baseOccupancy: 2,
        maxOccupancy: 2,
        baseRate: 1800,
        roomNumbers: ''
      }
    ];
  }

  removeRoomType(index: number): void {
    this.roomTypes = this.roomTypes.filter((_, itemIndex) => itemIndex !== index);
  }

  submit(): void {
    this.errorMessage = '';
    this.createdProperty = null;

    if (!this.form.ownerFullName || !this.form.ownerPhone || !this.form.propertyName) {
      this.errorMessage = 'Owner, phone number, and property name are required.';
      return;
    }

    if (this.roomTypes.length === 0) {
      this.errorMessage = 'Add at least one room type before creating the property.';
      return;
    }

    const payload: CreatePropertyAccountPayload = {
      ...this.form,
      roomTypes: this.roomTypes.map((roomType) => ({
        name: roomType.name,
        code: roomType.code.toUpperCase(),
        baseOccupancy: roomType.baseOccupancy,
        maxOccupancy: roomType.maxOccupancy,
        baseRate: roomType.baseRate,
        roomNumbers: this.toRoomNumberArray(roomType.roomNumbers)
      }))
    };

    this.isSaving = true;
    this.superAdminService.createPropertyAccount(payload).subscribe({
      next: (property) => {
        this.createdProperty = property;
        this.isSaving = false;
      },
      error: (error) => {
        this.errorMessage =
          error?.error?.message ?? 'Unable to create property account from the backend.';
        this.isSaving = false;
      }
    });
  }

  private toRoomNumberArray(roomNumbers: string): string[] {
    return roomNumbers
      .split(',')
      .map((value) => value.trim())
      .filter((value) => value.length > 0);
  }
}
