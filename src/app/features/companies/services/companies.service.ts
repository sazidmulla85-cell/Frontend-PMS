import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { APP_CONFIG } from '../../../core/config/app.config';
import {
  CompanyModel,
  CreateCompanyPayload
} from '../../../shared/models/company.model';

@Injectable({
  providedIn: 'root'
})
export class CompaniesService {
  constructor(private readonly http: HttpClient) {}

  getCompanies(propertyId: number): Observable<CompanyModel[]> {
    return this.http.get<CompanyModel[]>(
      `${APP_CONFIG.apiBaseUrl}/properties/${propertyId}/companies`
    );
  }

  createCompany(
    propertyId: number,
    payload: CreateCompanyPayload
  ): Observable<CompanyModel> {
    return this.http.post<CompanyModel>(
      `${APP_CONFIG.apiBaseUrl}/properties/${propertyId}/companies`,
      payload
    );
  }
}
