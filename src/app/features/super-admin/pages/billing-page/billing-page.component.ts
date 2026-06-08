import { Component, OnInit } from '@angular/core';

import {
  CreatePlatformInvoicePayload,
  PlatformInvoice,
  PropertyAccount,
  RecordPlatformInvoicePaymentPayload,
  SuperAdminOverview,
  SuperAdminService,
  SubscriptionStatus
} from '../../services/super-admin.service';

@Component({
  selector: 'app-super-admin-billing-page',
  templateUrl: './billing-page.component.html',
  styleUrls: ['./billing-page.component.scss']
})
export class BillingPageComponent implements OnInit {
  actionPropertyId: number | null = null;
  properties: PropertyAccount[] = [];
  overview!: SuperAdminOverview;
  statusFilter: 'all' | SubscriptionStatus = 'all';
  searchTerm = '';
  ledger: PlatformInvoice[] = [];
  invoicePropertyId: number | null = null;
  paymentInvoiceId: number | null = null;
  isLoading = true;
  errorMessage = '';
  successMessage = '';
  invoiceForm: CreatePlatformInvoicePayload = {
    billingMonth: new Date().toISOString().slice(0, 10),
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    totalAmount: 0,
    notes: ''
  };
  paymentForm: RecordPlatformInvoicePaymentPayload = {
    amount: 0,
    paymentMethod: 'BANK_TRANSFER',
    referenceNumber: ''
  };

  constructor(private readonly superAdminService: SuperAdminService) {
    this.properties = this.superAdminService.getPropertiesSnapshot();
    this.overview = this.superAdminService.getOverviewSnapshot();
    this.ledger = this.superAdminService.getLedgerSnapshot();

    this.superAdminService.properties$.subscribe((properties) => {
      this.properties = properties;
      this.overview = this.superAdminService.getOverviewSnapshot();
    });

    this.superAdminService.ledger$.subscribe((ledger) => {
      this.ledger = ledger;
    });
  }

  ngOnInit(): void {
    this.superAdminService.loadPortfolio().subscribe({
      next: () => {
        this.superAdminService.loadLedger().subscribe({
          next: () => {
            this.isLoading = false;
          },
          error: () => {
            this.errorMessage = 'Unable to load platform billing ledger from the backend.';
            this.isLoading = false;
          }
        });
      },
      error: () => {
        this.errorMessage = 'Unable to load subscription billing data from the backend.';
        this.isLoading = false;
      }
    });
  }

  get filteredProperties(): PropertyAccount[] {
    return this.properties.filter((property) => {
      const matchesFilter =
        this.statusFilter === 'all' || property.subscriptionStatus === this.statusFilter;
      const query = this.searchTerm.trim().toLowerCase();

      if (!matchesFilter) {
        return false;
      }

      if (!query) {
        return true;
      }

      return [
        property.propertyName,
        property.propertyCode,
        property.ownerName,
        property.subscriptionPlan,
        property.subscriptionStatus
      ]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }

  get suspendedCount(): number {
    return this.properties.filter((property) => property.subscriptionStatus === 'SUSPENDED').length;
  }

  get collectedMrr(): number {
    return this.properties
      .filter((property) => property.subscriptionStatus !== 'OVERDUE')
      .reduce((total, property) => total + property.monthlyRecurringRevenue, 0);
  }

  get atRiskMrr(): number {
    return this.properties
      .filter(
        (property) =>
          property.subscriptionStatus === 'OVERDUE' || property.subscriptionStatus === 'DUE_SOON'
      )
      .reduce((total, property) => total + property.monthlyRecurringRevenue, 0);
  }

  get visibleInvoices(): PlatformInvoice[] {
    return this.ledger.filter((invoice) => {
      const query = this.searchTerm.trim().toLowerCase();
      if (!query) {
        return true;
      }

      return [
        invoice.propertyName,
        invoice.invoiceNumber,
        invoice.planName,
        invoice.status
      ]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }

  getStatusLabel(status: SubscriptionStatus): string {
    return status.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (value) => value.toUpperCase());
  }

  get selectedInvoicePropertyName(): string {
    return this.properties.find((item) => item.propertyId === this.invoicePropertyId)?.propertyName ?? '';
  }

  get selectedPaymentInvoiceNumber(): string {
    return this.ledger.find((item) => item.id === this.paymentInvoiceId)?.invoiceNumber ?? '';
  }

  renew(property: PropertyAccount): void {
    if (this.actionPropertyId !== null) {
      return;
    }

    this.runAction(property.propertyId, this.superAdminService.renewPropertySubscription(property.propertyId));
  }

  suspend(property: PropertyAccount): void {
    if (this.actionPropertyId !== null || property.subscriptionStatus === 'SUSPENDED') {
      return;
    }

    this.runAction(
      property.propertyId,
      this.superAdminService.suspendPropertySubscription(property.propertyId)
    );
  }

  reactivate(property: PropertyAccount): void {
    if (this.actionPropertyId !== null || property.subscriptionStatus !== 'SUSPENDED') {
      return;
    }

    this.runAction(
      property.propertyId,
      this.superAdminService.reactivatePropertySubscription(property.propertyId)
    );
  }

  isActionLoading(propertyId: number): boolean {
    return this.actionPropertyId === propertyId;
  }

  openInvoiceForm(property: PropertyAccount): void {
    this.successMessage = '';
    this.errorMessage = '';
    this.invoicePropertyId = property.propertyId;
    this.invoiceForm = {
      billingMonth: new Date().toISOString().slice(0, 10),
      dueDate: property.renewalDate,
      totalAmount: property.monthlyRecurringRevenue,
      notes: `${property.subscriptionPlan} renewal invoice`
    };
  }

  createInvoice(): void {
    if (this.invoicePropertyId === null) {
      return;
    }

    this.actionPropertyId = this.invoicePropertyId;
    this.superAdminService.createInvoice(this.invoicePropertyId, this.invoiceForm).subscribe({
      next: () => {
        this.successMessage = 'Platform invoice created successfully.';
        this.actionPropertyId = null;
        this.invoicePropertyId = null;
      },
      error: (error) => {
        this.errorMessage = error?.error?.message ?? 'Unable to create platform invoice.';
        this.actionPropertyId = null;
      }
    });
  }

  openPaymentForm(invoice: PlatformInvoice): void {
    this.successMessage = '';
    this.errorMessage = '';
    this.paymentInvoiceId = invoice.id;
    this.paymentForm = {
      amount: invoice.outstandingAmount,
      paymentMethod: 'BANK_TRANSFER',
      referenceNumber: ''
    };
  }

  recordPayment(): void {
    if (this.paymentInvoiceId === null) {
      return;
    }

    const targetInvoiceId = this.paymentInvoiceId;
    this.actionPropertyId = -1;
    this.superAdminService.recordInvoicePayment(targetInvoiceId, this.paymentForm).subscribe({
      next: () => {
        this.successMessage = 'Invoice payment recorded successfully.';
        this.paymentInvoiceId = null;
        this.actionPropertyId = null;
      },
      error: (error) => {
        this.errorMessage = error?.error?.message ?? 'Unable to record invoice payment.';
        this.actionPropertyId = null;
      }
    });
  }

  private runAction(propertyId: number, request$: ReturnType<SuperAdminService['renewPropertySubscription']>): void {
    this.actionPropertyId = propertyId;
    this.errorMessage = '';
    this.successMessage = '';

    request$.subscribe({
      next: () => {
        this.actionPropertyId = null;
      },
      error: (error) => {
        this.errorMessage =
          error?.error?.message ?? 'Unable to update subscription status from the backend.';
        this.actionPropertyId = null;
      }
    });
  }
}
