export interface CompanyModel {
  companyId: number;
  name: string;
  gstVat?: string | null;
  contactPerson?: string | null;
  phone?: string | null;
  email?: string | null;
  city?: string | null;
  totalBilled: number;
  totalOutstanding: number;
  reservationsCount: number;
}

export interface CreateCompanyPayload {
  name: string;
  gstVat?: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  city?: string;
  billingAddress?: string;
}
