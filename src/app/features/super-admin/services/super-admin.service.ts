import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';

import { APP_CONFIG } from '../../../core/config/app.config';

export type PropertyHealthStatus = 'active' | 'onboarding' | 'attention' | 'inactive';
export type SubscriptionStatus = 'TRIAL' | 'ACTIVE' | 'DUE_SOON' | 'OVERDUE' | 'SUSPENDED';
export type CrmStage = 'LEAD' | 'DEMO' | 'TRIAL' | 'ACTIVE_CUSTOMER' | 'CHURNED';
export type CommunicationChannel = 'EMAIL' | 'SMS' | 'CALL' | 'NOTE';
export type CommunicationStatus = 'PENDING' | 'SENT' | 'FAILED';
export type PlatformInvoiceStatus =
  | 'DRAFT'
  | 'PENDING'
  | 'PARTIAL'
  | 'PAID'
  | 'OVERDUE'
  | 'CANCELLED';

export interface RoomTypeBlueprint {
  name: string;
  code: string;
  baseOccupancy: number;
  maxOccupancy: number;
  baseRate: number;
  roomNumbers: string[];
}

export interface PropertyAccount {
  propertyId: number;
  propertyName: string;
  propertyCode: string;
  propertyEmail: string;
  propertyPhone: string;
  ownerUserId: number;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  propertyActive: boolean;
  ownerActive: boolean;
  city: string;
  state: string;
  country: string;
  timezone: string;
  currencyCode: string;
  subscriptionPlan: string;
  subscriptionStatus: SubscriptionStatus;
  subscriptionStartDate: string;
  renewalDate: string;
  autoRenew: boolean;
  subscribedRoomCount: number;
  actualRoomCount: number;
  status: PropertyHealthStatus;
  roomTypes: RoomTypeBlueprint[];
  enabledModules: string[];
  lastActiveAt: string;
  monthlyRecurringRevenue: number;
}

export interface SuperAdminActivity {
  id: number;
  title: string;
  description: string;
  module: string;
  actorName: string;
  createdAt: string;
  emphasis: 'neutral' | 'success' | 'warning';
}

export interface SuperAdminFeature {
  name: string;
  tagline: string;
  adminControl: string;
  primaryMetric: string;
}

export interface CreatePropertyAccountPayload {
  organizationName: string;
  legalName: string;
  ownerFullName: string;
  ownerEmail: string;
  ownerPhone: string;
  ownerPassword: string;
  propertyName: string;
  propertyCode: string;
  propertyEmail: string;
  propertyPhone: string;
  city: string;
  state: string;
  country: string;
  timezone: string;
  currencyCode: string;
  subscribedRoomCount: number;
  roomTypes: RoomTypeBlueprint[];
}

export interface UpdatePropertyAccountPayload {
  ownerFullName: string;
  ownerEmail: string;
  ownerPhone: string;
  ownerPassword?: string;
  propertyName: string;
  propertyEmail: string;
  propertyPhone: string;
  city: string;
  state: string;
  country: string;
  timezone: string;
  currencyCode: string;
  subscribedRoomCount: number;
  subscriptionPlan: string;
  subscriptionStatus: SubscriptionStatus;
  subscriptionStartDate: string;
  renewalDate: string;
  monthlySubscriptionAmount: number;
  autoRenew: boolean;
  propertyActive: boolean;
  ownerActive: boolean;
}

export interface SuperAdminOverview {
  superAdminCount: number;
  hotelOwnerCount: number;
  activePropertyCount: number;
  inactivePropertyCount: number;
  overduePropertyCount: number;
  dueSoonPropertyCount: number;
  subscribedRoomCount: number;
  liveRoomCount: number;
  monthlyRecurringRevenue: number;
  needsAttentionCount: number;
}

export interface PlatformPlan {
  id: number;
  code: string;
  name: string;
  includedRooms: number;
  baseMonthlyAmount: number;
  perRoomAmount: number;
  description: string;
  modules: string[];
  active: boolean;
}

export interface UpdatePlatformPlanPayload {
  name: string;
  includedRooms: number;
  baseMonthlyAmount: number;
  perRoomAmount: number;
  description: string;
  modules: string[];
  active: boolean;
}

export interface MetricBreakdown {
  label: string;
  value: number;
}

export interface PlatformReport {
  totalProperties: number;
  activeProperties: number;
  dueSoonProperties: number;
  overdueProperties: number;
  suspendedProperties: number;
  churnedProperties: number;
  noRecentLoginCount: number;
  platformMrr: number;
  collectedThisMonth: number;
  outstandingInvoiced: number;
  pendingInvoices: number;
  paidInvoices: number;
  partialInvoices: number;
  crmBreakdown: MetricBreakdown[];
  planBreakdown: MetricBreakdown[];
}

export interface PlatformInvoicePayment {
  id: number;
  amount: number;
  paymentMethod: string;
  referenceNumber: string;
  receivedAt: string;
}

export interface PlatformInvoice {
  id: number;
  propertyId: number;
  propertyName: string;
  invoiceNumber: string;
  planName: string;
  billingMonth: string;
  dueDate: string;
  totalAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  status: PlatformInvoiceStatus;
  payments: PlatformInvoicePayment[];
}

export interface CreatePlatformInvoicePayload {
  billingMonth: string;
  dueDate: string;
  totalAmount: number;
  notes: string;
}

export interface RecordPlatformInvoicePaymentPayload {
  amount: number;
  paymentMethod: string;
  referenceNumber: string;
}

export interface PropertyCommunication {
  id: number;
  propertyId: number;
  propertyName: string;
  channel: CommunicationChannel;
  status: CommunicationStatus;
  subject: string;
  message: string;
  actorName: string;
  createdAt: string;
}

export interface CreatePropertyCommunicationPayload {
  propertyId: number;
  channel: CommunicationChannel;
  subject: string;
  message: string;
  actorName: string;
}

export interface AuditTimelineItem {
  id: number;
  description: string;
  module: string;
  action: string;
  createdAt: string;
}

export interface SupportPropertySummary {
  propertyId: number;
  propertyName: string;
  propertyCode: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  lastLoginAt: string | null;
  crmStage: CrmStage;
  accountManager: string;
  onboardingCompletionPercent: number;
  checklistCompleted: number;
  checklistTotal: number;
  enabledModules: string[];
  supportNotes: string;
  commercialNotes: string;
  legalName: string;
  gstNumber: string;
  billingEmail: string;
  billingPhone: string;
  billingAddress: string;
  roomCount: number;
  reservationCount: number;
  companyCount: number;
}

export interface SupportPropertyDetail {
  summary: SupportPropertySummary;
  onboardingChecklist: string[];
  recentAudits: AuditTimelineItem[];
  communications: PropertyCommunication[];
  invoices: PlatformInvoice[];
}

export interface UpdateSupportPropertyPayload {
  crmStage: CrmStage;
  accountManager: string;
  supportNotes: string;
  commercialNotes: string;
  legalName: string;
  gstNumber: string;
  billingEmail: string;
  billingPhone: string;
  billingAddress: string;
  enabledModules: string[];
}

export interface SupportOpenResponse {
  propertyId: number;
  propertyName: string;
  ownerName: string;
  message: string;
}

const FEATURE_MODULES: SuperAdminFeature[] = [
  {
    name: 'Property Accounts',
    tagline: 'Create and maintain each hotel account from one command center.',
    adminControl: 'Own onboarding, subscription room limits, and owner profile setup.',
    primaryMetric: 'Portfolio health'
  },
  {
    name: 'Rooms & Inventory',
    tagline: 'Track subscribed rooms against the rooms hotels have actually configured.',
    adminControl: 'Spot over-capacity, wrong room mixes, and rollout gaps instantly.',
    primaryMetric: 'Subscribed vs live rooms'
  },
  {
    name: 'Reservations',
    tagline: 'Monitor future stays and booking volumes across every property.',
    adminControl: 'Check which hotels are active and who needs support.',
    primaryMetric: 'Upcoming stays'
  },
  {
    name: 'Stay View',
    tagline: 'See whether hotels are using the operational calendar as intended.',
    adminControl: 'Review adoption before introducing more advanced automation.',
    primaryMetric: 'Operational adoption'
  },
  {
    name: 'Audit Logs',
    tagline: 'Keep a platform-level timeline of what changed and who triggered it.',
    adminControl: 'Supports accountability before security and role hardening arrive.',
    primaryMetric: 'Critical activity coverage'
  },
  {
    name: 'Platform Billing',
    tagline: 'Price each hotel based on the room count you onboarded.',
    adminControl: 'Estimate recurring revenue from active room subscriptions.',
    primaryMetric: 'Monthly recurring revenue'
  },
  {
    name: 'Support Workspace',
    tagline: 'Review onboarding completeness, owner activity, commercial profile, and communications.',
    adminControl: 'Operate in read-only support mode and track follow-ups before issues escalate.',
    primaryMetric: 'Onboarding completion'
  },
  {
    name: 'Plan Management',
    tagline: 'Maintain pricing, room limits, and feature entitlements for every package you sell.',
    adminControl: 'Standardize module access and keep billing predictable across the portfolio.',
    primaryMetric: 'Plan coverage'
  },
  {
    name: 'Platform Reports',
    tagline: 'Monitor churn, renewals, MRR, collections, and owner inactivity from one place.',
    adminControl: 'Connect sales, support, and finance signals without leaving super admin.',
    primaryMetric: 'Revenue and churn'
  }
];

const MODULE_SET = [
  'Dashboard',
  'Stay View',
  'Rooms',
  'Reservations',
  'Companies',
  'Audit Logs'
];

const SEED_ACTIVITIES: SuperAdminActivity[] = [
  {
    id: 1,
    title: 'Stay view adoption reviewed',
    description: 'Hotel Dwarika used stay view to create a direct reservation from the calendar.',
    module: 'Stay View',
    actorName: 'Super Admin',
    createdAt: '2026-04-13T08:42:00+05:30',
    emphasis: 'success'
  },
  {
    id: 2,
    title: 'Room subscription mismatch flagged',
    description: 'The White House has 28 subscribed rooms but only 26 live rooms configured.',
    module: 'Rooms',
    actorName: 'Platform Monitor',
    createdAt: '2026-04-13T08:05:00+05:30',
    emphasis: 'warning'
  },
  {
    id: 3,
    title: 'Reservation volume crossed weekly target',
    description: 'Lakeside Suites generated 41 future reservation nights in the last two days.',
    module: 'Reservations',
    actorName: 'Insights Engine',
    createdAt: '2026-04-12T18:25:00+05:30',
    emphasis: 'neutral'
  },
  {
    id: 4,
    title: 'Owner account created',
    description: 'Hotel Dwarika owner account was seeded from the backend demo onboarding flow.',
    module: 'Property Accounts',
    actorName: 'System Seeder',
    createdAt: '2026-04-11T09:30:00+05:30',
    emphasis: 'success'
  }
];

interface BackendPropertyAccountSummary {
  propertyId: number;
  propertyName: string;
  propertyCode: string;
  propertyEmail?: string | null;
  propertyPhone?: string | null;
  ownerUserId: number;
  ownerName: string;
  ownerPhone: string;
  ownerEmail?: string | null;
  propertyActive: boolean;
  ownerActive: boolean;
  subscribedRoomCount: number;
  actualRoomCount: number;
  city: string;
  state: string;
  country?: string | null;
  timezone?: string | null;
  currencyCode?: string | null;
  subscriptionPlan?: string | null;
  subscriptionStatus?: SubscriptionStatus | null;
  subscriptionStartDate?: string | null;
  renewalDate?: string | null;
  monthlySubscriptionAmount?: number | null;
  autoRenew?: boolean | null;
}

interface BackendAdminOverview {
  superAdminCount: number;
  hotelOwnerCount: number;
  activePropertyCount: number;
  properties: BackendPropertyAccountSummary[];
}

type BackendPlatformPlan = PlatformPlan;
type BackendPlatformReport = PlatformReport;
type BackendPlatformInvoice = PlatformInvoice;
type BackendPropertyCommunication = PropertyCommunication;
type BackendAuditTimelineItem = AuditTimelineItem;
type BackendSupportPropertySummary = SupportPropertySummary;
type BackendSupportPropertyDetail = {
  summary: BackendSupportPropertySummary;
  onboardingChecklist: string[];
  recentAudits: BackendAuditTimelineItem[];
  communications: BackendPropertyCommunication[];
  invoices: BackendPlatformInvoice[];
};

@Injectable({
  providedIn: 'root'
})
export class SuperAdminService {
  private readonly propertiesSubject = new BehaviorSubject<PropertyAccount[]>([]);
  private readonly activitiesSubject = new BehaviorSubject<SuperAdminActivity[]>(
    SEED_ACTIVITIES
  );
  private readonly overviewSubject = new BehaviorSubject<SuperAdminOverview>(
    createEmptyOverview()
  );
  private readonly plansSubject = new BehaviorSubject<PlatformPlan[]>([]);
  private readonly reportsSubject = new BehaviorSubject<PlatformReport>(createEmptyReport());
  private readonly ledgerSubject = new BehaviorSubject<PlatformInvoice[]>([]);
  private readonly communicationsSubject = new BehaviorSubject<PropertyCommunication[]>([]);
  private readonly supportPortfolioSubject = new BehaviorSubject<SupportPropertySummary[]>([]);
  private readonly supportDetailSubject = new BehaviorSubject<SupportPropertyDetail | null>(null);

  readonly properties$ = this.propertiesSubject.asObservable();
  readonly activities$ = this.activitiesSubject.asObservable();
  readonly overview$ = this.overviewSubject.asObservable();
  readonly plans$ = this.plansSubject.asObservable();
  readonly reports$ = this.reportsSubject.asObservable();
  readonly ledger$ = this.ledgerSubject.asObservable();
  readonly communications$ = this.communicationsSubject.asObservable();
  readonly supportPortfolio$ = this.supportPortfolioSubject.asObservable();
  readonly supportDetail$ = this.supportDetailSubject.asObservable();

  constructor(private readonly http: HttpClient) {}

  getFeatureModules(): SuperAdminFeature[] {
    return FEATURE_MODULES;
  }

  getPropertiesSnapshot(): PropertyAccount[] {
    return this.propertiesSubject.getValue();
  }

  getActivitiesSnapshot(): SuperAdminActivity[] {
    return this.activitiesSubject.getValue();
  }

  getOverviewSnapshot(): SuperAdminOverview {
    return this.overviewSubject.getValue();
  }

  getPlansSnapshot(): PlatformPlan[] {
    return this.plansSubject.getValue();
  }

  getReportsSnapshot(): PlatformReport {
    return this.reportsSubject.getValue();
  }

  getLedgerSnapshot(): PlatformInvoice[] {
    return this.ledgerSubject.getValue();
  }

  getCommunicationsSnapshot(): PropertyCommunication[] {
    return this.communicationsSubject.getValue();
  }

  getSupportPortfolioSnapshot(): SupportPropertySummary[] {
    return this.supportPortfolioSubject.getValue();
  }

  getSupportDetailSnapshot(): SupportPropertyDetail | null {
    return this.supportDetailSubject.getValue();
  }

  loadPortfolio(): Observable<SuperAdminOverview> {
    return this.http
      .get<BackendAdminOverview>(`${APP_CONFIG.apiBaseUrl}/admin/overview`)
      .pipe(
        map((response) => this.toPortfolioState(response)),
        tap((state) => {
          this.propertiesSubject.next(state.properties);
          this.overviewSubject.next(state.overview);
          this.activitiesSubject.next(this.mergeGeneratedActivities(state.properties));
        }),
        map((state) => state.overview)
      );
  }

  createPropertyAccount(payload: CreatePropertyAccountPayload): Observable<PropertyAccount> {
    return this.http
      .post<BackendPropertyAccountSummary>(`${APP_CONFIG.apiBaseUrl}/admin/properties`, payload)
      .pipe(
        map((response) => this.mapPropertyAccount(response)),
        tap((property) => {
          const properties = [...this.getPropertiesSnapshot(), property].sort((left, right) =>
            left.propertyName.localeCompare(right.propertyName)
          );
          this.propertiesSubject.next(properties);
          this.overviewSubject.next(this.buildOverview(properties));

          const activity: SuperAdminActivity = {
            id: this.getActivitiesSnapshot().reduce(
              (highestId, item) => Math.max(highestId, item.id),
              0
            ) + 1,
            title: 'Property account onboarded',
            description:
              `${property.propertyName} was added with ${property.subscribedRoomCount} subscribed rooms for ${property.ownerName}.`,
            module: 'Property Accounts',
            actorName: 'Super Admin',
            createdAt: new Date().toISOString(),
            emphasis: 'success'
          };

          this.activitiesSubject.next([activity, ...this.mergeGeneratedActivities(properties)]);
        })
      );
  }

  updatePropertyAccount(
    propertyId: number,
    payload: UpdatePropertyAccountPayload
  ): Observable<PropertyAccount> {
    return this.http
      .put<BackendPropertyAccountSummary>(
        `${APP_CONFIG.apiBaseUrl}/admin/properties/${propertyId}`,
        payload
      )
      .pipe(
        map((response) => this.mapPropertyAccount(response)),
        tap((updatedProperty) => {
          const properties = this.getPropertiesSnapshot()
            .map((property) =>
              property.propertyId === updatedProperty.propertyId ? updatedProperty : property
            )
            .sort((left, right) => left.propertyName.localeCompare(right.propertyName));
          this.propertiesSubject.next(properties);
          this.overviewSubject.next(this.buildOverview(properties));
          this.activitiesSubject.next([
            {
              id: this.nextActivityId(),
              title: 'Property account updated',
              description: `${updatedProperty.propertyName} subscription and owner controls were updated by super admin.`,
              module: 'Property Accounts',
              actorName: 'Super Admin',
              createdAt: new Date().toISOString(),
              emphasis: updatedProperty.status === 'inactive' ? 'warning' : 'success'
            },
            ...this.mergeGeneratedActivities(properties)
          ]);
        })
      );
  }

  renewPropertySubscription(propertyId: number): Observable<PropertyAccount> {
    return this.http
      .post<BackendPropertyAccountSummary>(
        `${APP_CONFIG.apiBaseUrl}/admin/properties/${propertyId}/renew`,
        {}
      )
      .pipe(
        map((response) => this.mapPropertyAccount(response)),
        tap((property) =>
          this.applyPropertyMutation(
            property,
            'Subscription renewed',
            `${property.propertyName} renewal was extended and the account is now active.`,
            'success'
          )
        )
      );
  }

  suspendPropertySubscription(propertyId: number): Observable<PropertyAccount> {
    return this.http
      .post<BackendPropertyAccountSummary>(
        `${APP_CONFIG.apiBaseUrl}/admin/properties/${propertyId}/suspend`,
        {}
      )
      .pipe(
        map((response) => this.mapPropertyAccount(response)),
        tap((property) =>
          this.applyPropertyMutation(
            property,
            'Subscription suspended',
            `${property.propertyName} was suspended from the billing workspace.`,
            'warning'
          )
        )
      );
  }

  reactivatePropertySubscription(propertyId: number): Observable<PropertyAccount> {
    return this.http
      .post<BackendPropertyAccountSummary>(
        `${APP_CONFIG.apiBaseUrl}/admin/properties/${propertyId}/reactivate`,
        {}
      )
      .pipe(
        map((response) => this.mapPropertyAccount(response)),
        tap((property) =>
          this.applyPropertyMutation(
            property,
            'Subscription reactivated',
            `${property.propertyName} was restored to an operational billing state.`,
            'success'
          )
        )
      );
  }

  calculateMonthlyRecurringRevenue(subscribedRoomCount: number): number {
    return 8500 + subscribedRoomCount * 649;
  }

  loadPlans(): Observable<PlatformPlan[]> {
    return this.http.get<BackendPlatformPlan[]>(`${APP_CONFIG.apiBaseUrl}/admin/platform/plans`).pipe(
      tap((plans) => this.plansSubject.next(plans))
    );
  }

  updatePlan(planId: number, payload: UpdatePlatformPlanPayload): Observable<PlatformPlan> {
    return this.http
      .put<BackendPlatformPlan>(`${APP_CONFIG.apiBaseUrl}/admin/platform/plans/${planId}`, payload)
      .pipe(
        tap((updatedPlan) => {
          const plans = this.getPlansSnapshot()
            .map((plan) => (plan.id === updatedPlan.id ? updatedPlan : plan))
            .sort((left, right) => left.includedRooms - right.includedRooms);
          this.plansSubject.next(plans);
          this.activitiesSubject.next([
            {
              id: this.nextActivityId(),
              title: 'Platform plan updated',
              description: `${updatedPlan.name} pricing and module entitlement settings were updated.`,
              module: 'Plans',
              actorName: 'Super Admin',
              createdAt: new Date().toISOString(),
              emphasis: 'success'
            },
            ...this.getActivitiesSnapshot()
          ]);
        })
      );
  }

  loadReports(): Observable<PlatformReport> {
    return this.http
      .get<BackendPlatformReport>(`${APP_CONFIG.apiBaseUrl}/admin/platform/reports`)
      .pipe(tap((report) => this.reportsSubject.next(report)));
  }

  loadLedger(): Observable<PlatformInvoice[]> {
    return this.http
      .get<BackendPlatformInvoice[]>(`${APP_CONFIG.apiBaseUrl}/admin/platform/ledger`)
      .pipe(tap((ledger) => this.ledgerSubject.next(ledger)));
  }

  createInvoice(propertyId: number, payload: CreatePlatformInvoicePayload): Observable<PlatformInvoice> {
    return this.http
      .post<BackendPlatformInvoice>(
        `${APP_CONFIG.apiBaseUrl}/admin/platform/ledger/properties/${propertyId}/invoice`,
        payload
      )
      .pipe(
        tap((invoice) => {
          this.ledgerSubject.next([invoice, ...this.getLedgerSnapshot()]);
          this.prependActivity(
            'Platform invoice created',
            `${invoice.invoiceNumber} was created for ${invoice.propertyName}.`,
            'Billing',
            'success'
          );
        })
      );
  }

  recordInvoicePayment(
    invoiceId: number,
    payload: RecordPlatformInvoicePaymentPayload
  ): Observable<PlatformInvoice> {
    return this.http
      .post<BackendPlatformInvoice>(
        `${APP_CONFIG.apiBaseUrl}/admin/platform/ledger/invoices/${invoiceId}/payments`,
        payload
      )
      .pipe(
        tap((updatedInvoice) => {
          this.ledgerSubject.next(
            this.getLedgerSnapshot().map((invoice) =>
              invoice.id === updatedInvoice.id ? updatedInvoice : invoice
            )
          );
          this.prependActivity(
            'Platform invoice payment recorded',
            `${updatedInvoice.propertyName} now has ${updatedInvoice.paidAmount} collected against ${updatedInvoice.invoiceNumber}.`,
            'Billing',
            updatedInvoice.status === 'PAID' ? 'success' : 'neutral'
          );
        })
      );
  }

  loadSupportPortfolio(): Observable<SupportPropertySummary[]> {
    return this.http
      .get<BackendSupportPropertySummary[]>(`${APP_CONFIG.apiBaseUrl}/admin/platform/support`)
      .pipe(tap((portfolio) => this.supportPortfolioSubject.next(portfolio)));
  }

  loadSupportDetail(propertyId: number): Observable<SupportPropertyDetail> {
    return this.http
      .get<BackendSupportPropertyDetail>(`${APP_CONFIG.apiBaseUrl}/admin/platform/support/${propertyId}`)
      .pipe(tap((detail) => this.supportDetailSubject.next(detail)));
  }

  updateSupportProperty(
    propertyId: number,
    payload: UpdateSupportPropertyPayload
  ): Observable<SupportPropertySummary> {
    return this.http
      .put<BackendSupportPropertySummary>(
        `${APP_CONFIG.apiBaseUrl}/admin/platform/support/${propertyId}`,
        payload
      )
      .pipe(
        tap((summary) => {
          this.supportPortfolioSubject.next(
            this.getSupportPortfolioSnapshot().map((item) =>
              item.propertyId === summary.propertyId ? summary : item
            )
          );
          const currentDetail = this.getSupportDetailSnapshot();
          if (currentDetail?.summary.propertyId === summary.propertyId) {
            this.supportDetailSubject.next({
              ...currentDetail,
              summary
            });
          }
          this.prependActivity(
            'Support profile updated',
            `${summary.propertyName} CRM, commercial, and entitlement settings were updated.`,
            'Support',
            'success'
          );
        })
      );
  }

  openSupportView(propertyId: number): Observable<SupportOpenResponse> {
    return this.http
      .post<SupportOpenResponse>(`${APP_CONFIG.apiBaseUrl}/admin/platform/support/${propertyId}/open`, {})
      .pipe(
        tap((response) => {
          this.prependActivity(
            'Support view opened',
            response.message,
            'Support',
            'neutral'
          );
        })
      );
  }

  loadCommunications(): Observable<PropertyCommunication[]> {
    return this.http
      .get<BackendPropertyCommunication[]>(`${APP_CONFIG.apiBaseUrl}/admin/platform/communications`)
      .pipe(tap((communications) => this.communicationsSubject.next(communications)));
  }

  createCommunication(
    payload: CreatePropertyCommunicationPayload
  ): Observable<PropertyCommunication> {
    return this.http
      .post<BackendPropertyCommunication>(
        `${APP_CONFIG.apiBaseUrl}/admin/platform/communications`,
        payload
      )
      .pipe(
        tap((communication) => {
          this.communicationsSubject.next([communication, ...this.getCommunicationsSnapshot()]);
          const detail = this.getSupportDetailSnapshot();
          if (detail?.summary.propertyId === communication.propertyId) {
            this.supportDetailSubject.next({
              ...detail,
              communications: [communication, ...detail.communications]
            });
          }
          this.prependActivity(
            'Owner communication logged',
            `${communication.channel.toLowerCase()} update added for ${communication.propertyName}.`,
            'Communications',
            'neutral'
          );
        })
      );
  }

  private toPortfolioState(response: BackendAdminOverview): {
    properties: PropertyAccount[];
    overview: SuperAdminOverview;
  } {
    const properties = response.properties.map((property) => this.mapPropertyAccount(property));

    return {
      properties,
      overview: {
        ...this.buildOverview(properties),
        superAdminCount: response.superAdminCount,
        hotelOwnerCount: response.hotelOwnerCount,
        activePropertyCount: response.activePropertyCount
      }
    };
  }

  private buildOverview(properties: PropertyAccount[]): SuperAdminOverview {
    return {
      superAdminCount: 1,
      hotelOwnerCount: properties.length,
      activePropertyCount: properties.filter((property) => property.status === 'active').length,
      inactivePropertyCount: properties.filter((property) => property.status === 'inactive').length,
      overduePropertyCount: properties.filter(
        (property) => property.subscriptionStatus === 'OVERDUE'
      ).length,
      dueSoonPropertyCount: properties.filter(
        (property) => property.subscriptionStatus === 'DUE_SOON'
      ).length,
      subscribedRoomCount: properties.reduce(
        (total, property) => total + property.subscribedRoomCount,
        0
      ),
      liveRoomCount: properties.reduce((total, property) => total + property.actualRoomCount, 0),
      monthlyRecurringRevenue: properties.reduce(
        (total, property) => total + property.monthlyRecurringRevenue,
        0
      ),
      needsAttentionCount: properties.filter((property) => property.status === 'attention').length
    };
  }

  private prependActivity(
    title: string,
    description: string,
    module: string,
    emphasis: 'neutral' | 'success' | 'warning'
  ): void {
    this.activitiesSubject.next([
      {
        id: this.nextActivityId(),
        title,
        description,
        module,
        actorName: 'Super Admin',
        createdAt: new Date().toISOString(),
        emphasis
      },
      ...this.getActivitiesSnapshot()
    ]);
  }

  private mapPropertyAccount(property: BackendPropertyAccountSummary): PropertyAccount {
    return {
      propertyId: property.propertyId,
      propertyName: property.propertyName,
      propertyCode: property.propertyCode,
      propertyEmail: property.propertyEmail ?? '',
      propertyPhone: property.propertyPhone ?? '',
      ownerUserId: property.ownerUserId,
      ownerName: property.ownerName,
      ownerPhone: property.ownerPhone,
      ownerEmail: property.ownerEmail ?? '',
      propertyActive: property.propertyActive,
      ownerActive: property.ownerActive,
      city: property.city,
      state: property.state,
      country: property.country ?? 'India',
      timezone: property.timezone ?? 'Asia/Kolkata',
      currencyCode: property.currencyCode ?? 'INR',
      subscriptionPlan: property.subscriptionPlan ?? this.resolvePlanName(property.subscribedRoomCount),
      subscriptionStatus: property.subscriptionStatus ?? 'ACTIVE',
      subscriptionStartDate:
        property.subscriptionStartDate ?? new Date().toISOString().slice(0, 10),
      renewalDate: property.renewalDate ?? this.buildRenewalDateFallback(),
      autoRenew: property.autoRenew ?? true,
      subscribedRoomCount: property.subscribedRoomCount,
      actualRoomCount: property.actualRoomCount,
      status: this.resolveHealthStatus(property),
      roomTypes: [],
      enabledModules: MODULE_SET,
      lastActiveAt: new Date().toISOString(),
      monthlyRecurringRevenue:
        property.monthlySubscriptionAmount ??
        this.calculateMonthlyRecurringRevenue(property.subscribedRoomCount)
    };
  }

  private mergeGeneratedActivities(properties: PropertyAccount[]): SuperAdminActivity[] {
    const generatedActivities = properties
      .filter((property) => property.actualRoomCount < property.subscribedRoomCount)
      .map((property, index) => ({
        id: 10_000 + index,
        title: 'Room subscription mismatch flagged',
        description: `${property.propertyName} has ${property.subscribedRoomCount} subscribed rooms but only ${property.actualRoomCount} live rooms configured.`,
        module: 'Rooms',
        actorName: 'Platform Monitor',
        createdAt: property.lastActiveAt,
        emphasis: 'warning' as const
      }));

    return [...generatedActivities, ...SEED_ACTIVITIES];
  }

  private resolveHealthStatus(
    property: Pick<
      BackendPropertyAccountSummary,
      'propertyActive' | 'ownerActive' | 'actualRoomCount' | 'subscribedRoomCount'
    >
  ): PropertyHealthStatus {
    if (!property.propertyActive || !property.ownerActive) {
      return 'inactive';
    }

    if (property.actualRoomCount === 0) {
      return 'onboarding';
    }

    if (property.actualRoomCount < property.subscribedRoomCount) {
      return 'attention';
    }

    return 'active';
  }

  private nextActivityId(): number {
    return this.getActivitiesSnapshot().reduce(
      (highestId, item) => Math.max(highestId, item.id),
      0
    ) + 1;
  }

  private resolvePlanName(subscribedRoomCount: number): string {
    if (subscribedRoomCount >= 25) {
      return 'Enterprise';
    }

    if (subscribedRoomCount >= 12) {
      return 'Growth';
    }

    return 'Starter';
  }

  private buildRenewalDateFallback(): string {
    const renewalDate = new Date();
    renewalDate.setDate(renewalDate.getDate() + 30);
    return renewalDate.toISOString().slice(0, 10);
  }

  private applyPropertyMutation(
    updatedProperty: PropertyAccount,
    title: string,
    description: string,
    emphasis: 'neutral' | 'success' | 'warning'
  ): void {
    const properties = this.getPropertiesSnapshot()
      .map((property) =>
        property.propertyId === updatedProperty.propertyId ? updatedProperty : property
      )
      .sort((left, right) => left.propertyName.localeCompare(right.propertyName));

    this.propertiesSubject.next(properties);
    this.overviewSubject.next(this.buildOverview(properties));
    this.activitiesSubject.next([
      {
        id: this.nextActivityId(),
        title,
        description,
        module: 'Platform Billing',
        actorName: 'Super Admin',
        createdAt: new Date().toISOString(),
        emphasis
      },
      ...this.mergeGeneratedActivities(properties)
    ]);
  }
}

function createEmptyOverview(): SuperAdminOverview {
  return {
    superAdminCount: 0,
    hotelOwnerCount: 0,
    activePropertyCount: 0,
    inactivePropertyCount: 0,
    overduePropertyCount: 0,
    dueSoonPropertyCount: 0,
    subscribedRoomCount: 0,
    liveRoomCount: 0,
    monthlyRecurringRevenue: 0,
    needsAttentionCount: 0
  };
}

function createEmptyReport(): PlatformReport {
  return {
    totalProperties: 0,
    activeProperties: 0,
    dueSoonProperties: 0,
    overdueProperties: 0,
    suspendedProperties: 0,
    churnedProperties: 0,
    noRecentLoginCount: 0,
    platformMrr: 0,
    collectedThisMonth: 0,
    outstandingInvoiced: 0,
    pendingInvoices: 0,
    paidInvoices: 0,
    partialInvoices: 0,
    crmBreakdown: [],
    planBreakdown: []
  };
}
