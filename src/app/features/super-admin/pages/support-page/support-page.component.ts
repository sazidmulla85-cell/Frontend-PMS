import { Component, OnInit } from '@angular/core';

import {
  CommunicationChannel,
  CrmStage,
  CreatePropertyCommunicationPayload,
  SupportPropertyDetail,
  SupportPropertySummary,
  SuperAdminService,
  UpdateSupportPropertyPayload
} from '../../services/super-admin.service';

@Component({
  selector: 'app-super-admin-support-page',
  templateUrl: './support-page.component.html',
  styleUrls: ['./support-page.component.scss']
})
export class SupportPageComponent implements OnInit {
  readonly crmStages: CrmStage[] = ['LEAD', 'DEMO', 'TRIAL', 'ACTIVE_CUSTOMER', 'CHURNED'];
  readonly communicationChannels: CommunicationChannel[] = ['EMAIL', 'SMS', 'CALL', 'NOTE'];
  readonly moduleChoices = [
    'Dashboard',
    'Stay View',
    'Rooms',
    'Reservations',
    'Companies',
    'Audit Logs',
    'Platform Reports',
    'Support'
  ];
  portfolio: SupportPropertySummary[] = [];
  detail: SupportPropertyDetail | null = null;
  selectedPropertyId: number | null = null;
  isLoading = true;
  isDetailLoading = false;
  isSaving = false;
  isSending = false;
  errorMessage = '';
  successMessage = '';
  searchTerm = '';
  editForm: UpdateSupportPropertyPayload = {
    crmStage: 'ACTIVE_CUSTOMER',
    accountManager: '',
    supportNotes: '',
    commercialNotes: '',
    legalName: '',
    gstNumber: '',
    billingEmail: '',
    billingPhone: '',
    billingAddress: '',
    enabledModules: []
  };
  communicationForm: CreatePropertyCommunicationPayload = {
    propertyId: 0,
    channel: 'EMAIL',
    subject: '',
    message: '',
    actorName: 'Super Admin'
  };

  constructor(private readonly superAdminService: SuperAdminService) {
    this.portfolio = this.superAdminService.getSupportPortfolioSnapshot();
    this.detail = this.superAdminService.getSupportDetailSnapshot();

    this.superAdminService.supportPortfolio$.subscribe((portfolio) => {
      this.portfolio = portfolio;
    });

    this.superAdminService.supportDetail$.subscribe((detail) => {
      this.detail = detail;
    });
  }

  ngOnInit(): void {
    this.superAdminService.loadSupportPortfolio().subscribe({
      next: (portfolio) => {
        this.isLoading = false;
        if (portfolio.length > 0) {
          this.selectProperty(portfolio[0].propertyId);
        }
      },
      error: () => {
        this.errorMessage = 'Unable to load the support portfolio.';
        this.isLoading = false;
      }
    });
  }

  get filteredPortfolio(): SupportPropertySummary[] {
    const query = this.searchTerm.trim().toLowerCase();
    return this.portfolio.filter((property) => {
      if (!query) {
        return true;
      }

      return [
        property.propertyName,
        property.propertyCode,
        property.ownerName,
        property.ownerPhone,
        property.ownerEmail,
        property.crmStage,
        property.accountManager
      ]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }

  selectProperty(propertyId: number): void {
    this.selectedPropertyId = propertyId;
    this.isDetailLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.superAdminService.loadSupportDetail(propertyId).subscribe({
      next: (detail) => {
        this.patchForms(detail);
        this.isDetailLoading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load support detail for the selected property.';
        this.isDetailLoading = false;
      }
    });
  }

  saveSupportProfile(): void {
    if (!this.detail || this.isSaving) {
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.superAdminService
      .updateSupportProperty(this.detail.summary.propertyId, this.editForm)
      .subscribe({
        next: (summary) => {
          if (this.detail) {
            this.detail = {
              ...this.detail,
              summary
            };
          }
          this.successMessage = `${summary.propertyName} support profile updated.`;
          this.isSaving = false;
        },
        error: (error) => {
          this.errorMessage = error?.error?.message ?? 'Unable to save support settings.';
          this.isSaving = false;
        }
      });
  }

  openSupportMode(): void {
    if (!this.detail) {
      return;
    }

    this.superAdminService.openSupportView(this.detail.summary.propertyId).subscribe({
      next: (response) => {
        this.successMessage = response.message;
      },
      error: () => {
        this.errorMessage = 'Unable to open support mode for this property.';
      }
    });
  }

  sendCommunication(): void {
    if (!this.detail || this.isSending) {
      return;
    }

    this.isSending = true;
    this.errorMessage = '';
    this.communicationForm.propertyId = this.detail.summary.propertyId;

    this.superAdminService.createCommunication(this.communicationForm).subscribe({
      next: () => {
        this.communicationForm = {
          propertyId: this.detail?.summary.propertyId ?? 0,
          channel: 'EMAIL',
          subject: '',
          message: '',
          actorName: 'Super Admin'
        };
        this.successMessage = 'Communication log added successfully.';
        this.isSending = false;
      },
      error: (error) => {
        this.errorMessage = error?.error?.message ?? 'Unable to create communication log.';
        this.isSending = false;
      }
    });
  }

  toggleModule(module: string, checked: boolean): void {
    this.editForm.enabledModules = checked
      ? [...this.editForm.enabledModules, module].filter(
          (value, index, values) => values.indexOf(value) === index
        )
      : this.editForm.enabledModules.filter((value) => value !== module);
  }

  private patchForms(detail: SupportPropertyDetail): void {
    this.editForm = {
      crmStage: detail.summary.crmStage,
      accountManager: detail.summary.accountManager ?? '',
      supportNotes: detail.summary.supportNotes ?? '',
      commercialNotes: detail.summary.commercialNotes ?? '',
      legalName: detail.summary.legalName ?? '',
      gstNumber: detail.summary.gstNumber ?? '',
      billingEmail: detail.summary.billingEmail ?? '',
      billingPhone: detail.summary.billingPhone ?? '',
      billingAddress: detail.summary.billingAddress ?? '',
      enabledModules: [...detail.summary.enabledModules]
    };
    this.communicationForm.propertyId = detail.summary.propertyId;
  }
}
