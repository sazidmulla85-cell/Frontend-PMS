import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';

import { APP_CONFIG } from '../config/app.config';
import { StorageService } from '../services/storage.service';

export type AppRole = 'super_admin' | 'hotel_owner';
export type PropertySubscriptionStatus =
  | 'TRIAL'
  | 'ACTIVE'
  | 'DUE_SOON'
  | 'OVERDUE'
  | 'SUSPENDED';

export interface AccessibleProperty {
  propertyId: number;
  propertyName: string;
  propertyCode: string;
  propertyActive: boolean;
  subscriptionStatus: PropertySubscriptionStatus;
  renewalDate?: string | null;
}

export interface AppSession {
  userId: number;
  fullName: string;
  role: AppRole;
  email: string;
  phone: string;
  organizationId: number;
  accessToken: string;
  accessTokenExpiresAt: string;
  properties: AccessibleProperty[];
  propertyId?: number;
  propertyName?: string;
  propertyCode?: string;
  propertyActive?: boolean;
  subscriptionStatus?: PropertySubscriptionStatus;
  renewalDate?: string | null;
}

interface BackendSessionResponse {
  userId: number;
  fullName: string;
  role: string;
  email: string;
  phone: string;
  organizationId: number;
  properties: AccessibleProperty[];
  accessToken: string;
  accessTokenExpiresAt: string;
}

interface MessageResponse {
  message: string;
}

const STORAGE_KEY = 'frontend-pms.session';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly sessionSubject: BehaviorSubject<AppSession | null>;
  readonly session$: Observable<AppSession | null>;

  constructor(
    private readonly http: HttpClient,
    private readonly storageService: StorageService
  ) {
    const storedSession = this.storageService.getItem<AppSession>(STORAGE_KEY);
    const activeSession = storedSession && this.isSessionActive(storedSession) ? storedSession : null;
    if (storedSession && !activeSession) {
      this.storageService.removeItem(STORAGE_KEY);
    }

    this.sessionSubject = new BehaviorSubject<AppSession | null>(
      activeSession
    );
    this.session$ = this.sessionSubject.asObservable();
  }

  login(identifier: string, password: string): Observable<AppSession> {
    return this.http
      .post<BackendSessionResponse>(`${APP_CONFIG.apiBaseUrl}/auth/login`, {
        identifier,
        password
      })
      .pipe(
        map((response) => this.toAppSession(response)),
        tap((session) => {
          this.sessionSubject.next(session);
          this.storageService.setItem(STORAGE_KEY, session);
        })
      );
  }

  requestPasswordReset(email: string): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${APP_CONFIG.apiBaseUrl}/auth/forgot-password`, {
      email
    });
  }

  resetPassword(
    token: string,
    newPassword: string,
    confirmPassword: string
  ): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${APP_CONFIG.apiBaseUrl}/auth/reset-password`, {
      token,
      newPassword,
      confirmPassword
    });
  }

  logout(): void {
    this.sessionSubject.next(null);
    this.storageService.removeItem(STORAGE_KEY);
  }

  getSnapshot(): AppSession | null {
    return this.sessionSubject.value;
  }

  isAuthenticated(): boolean {
    const session = this.getSnapshot();
    if (!session || !this.isSessionActive(session)) {
      if (session) {
        this.logout();
      }
      return false;
    }
    return true;
  }

  getAccessToken(): string | null {
    const session = this.getSnapshot();
    if (!session || !this.isSessionActive(session)) {
      if (session) {
        this.logout();
      }
      return null;
    }
    return session.accessToken;
  }

  private toAppSession(response: BackendSessionResponse): AppSession {
    const primaryProperty = response.properties[0];

    return {
      userId: response.userId,
      fullName: response.fullName,
      role: response.role.toLowerCase() as AppRole,
      email: response.email,
      phone: response.phone,
      organizationId: response.organizationId,
      accessToken: response.accessToken,
      accessTokenExpiresAt: response.accessTokenExpiresAt,
      properties: response.properties,
      propertyId: primaryProperty?.propertyId,
      propertyName: primaryProperty?.propertyName,
      propertyCode: primaryProperty?.propertyCode,
      propertyActive: primaryProperty?.propertyActive,
      subscriptionStatus: primaryProperty?.subscriptionStatus,
      renewalDate: primaryProperty?.renewalDate
    };
  }

  private isSessionActive(session: AppSession): boolean {
    const expirationMs = Date.parse(session.accessTokenExpiresAt);
    return Number.isFinite(expirationMs) && expirationMs > Date.now();
  }
}
