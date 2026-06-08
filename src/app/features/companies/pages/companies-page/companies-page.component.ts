import { Component, OnInit } from '@angular/core';

import { AuthService } from '../../../../core/auth/auth.service';
import { CompanyModel } from '../../../../shared/models/company.model';
import { CompaniesService } from '../../services/companies.service';

@Component({
  selector: 'app-companies-page',
  templateUrl: './companies-page.component.html',
  styleUrls: ['./companies-page.component.scss']
})
export class CompaniesPageComponent implements OnInit {
  companies: CompanyModel[] = [];
  filteredCompanies: CompanyModel[] = [];
  search = '';
  isLoading = true;
  isSaving = false;
  showCreateForm = false;
  errorMessage = '';
  formModel = {
    name: '',
    gstVat: '',
    contactPerson: '',
    phone: '',
    email: '',
    city: '',
    billingAddress: ''
  };

  private propertyId: number | null = null;

  constructor(
    private readonly authService: AuthService,
    private readonly companiesService: CompaniesService
  ) {}

  ngOnInit(): void {
    this.propertyId = this.authService.getSnapshot()?.propertyId ?? null;

    if (!this.propertyId) {
      this.errorMessage = 'No property is linked to the current user session.';
      this.isLoading = false;
      return;
    }

    this.loadCompanies();
  }

  toggleCreateForm(): void {
    this.showCreateForm = !this.showCreateForm;
  }

  applySearch(): void {
    const normalized = this.search.trim().toLowerCase();
    this.filteredCompanies = this.companies.filter((company) => {
      if (!normalized) {
        return true;
      }

      return (
        company.name.toLowerCase().includes(normalized) ||
        (company.gstVat ?? '').toLowerCase().includes(normalized) ||
        (company.contactPerson ?? '').toLowerCase().includes(normalized) ||
        (company.city ?? '').toLowerCase().includes(normalized)
      );
    });
  }

  createCompany(): void {
    if (!this.propertyId || !this.formModel.name.trim() || this.isSaving) {
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    this.companiesService
      .createCompany(this.propertyId, {
        name: this.formModel.name.trim(),
        gstVat: this.formModel.gstVat.trim() || undefined,
        contactPerson: this.formModel.contactPerson.trim() || undefined,
        phone: this.formModel.phone.trim() || undefined,
        email: this.formModel.email.trim() || undefined,
        city: this.formModel.city.trim() || undefined,
        billingAddress: this.formModel.billingAddress.trim() || undefined
      })
      .subscribe({
        next: (company) => {
          this.companies = [company, ...this.companies];
          this.resetForm();
          this.showCreateForm = false;
          this.isSaving = false;
          this.applySearch();
        },
        error: () => {
          this.errorMessage = 'Unable to create company ledger right now.';
          this.isSaving = false;
        }
      });
  }

  private loadCompanies(): void {
    if (!this.propertyId) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.companiesService.getCompanies(this.propertyId).subscribe({
      next: (companies) => {
        this.companies = companies;
        this.applySearch();
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load company ledgers from the backend.';
        this.isLoading = false;
      }
    });
  }

  private resetForm(): void {
    this.formModel = {
      name: '',
      gstVat: '',
      contactPerson: '',
      phone: '',
      email: '',
      city: '',
      billingAddress: ''
    };
  }
}
