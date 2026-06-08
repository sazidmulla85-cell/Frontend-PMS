import { Component } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

import { AppSession, AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  title = 'Frontend PMS Workspace';
  session: AppSession | null = null;

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router
  ) {
    this.session = this.authService.getSnapshot();

    this.authService.session$.subscribe((session) => {
      this.session = session;
      this.refreshHeadings(this.router.url);
    });

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.refreshHeadings(this.router.url));

    this.refreshHeadings(this.router.url);
  }

  private refreshHeadings(url: string): void {
    if (url.startsWith('/super-admin')) {
      this.title = this.getSuperAdminTitle(url);
      return;
    }

    this.title = this.getHotelWorkspaceTitle(url);
  }

  private getSuperAdminTitle(url: string): string {
    if (url.includes('/properties')) {
      return 'Property Portfolio';
    }

    if (url.includes('/onboarding')) {
      return 'Owner Onboarding';
    }

    if (url.includes('/activity')) {
      return 'Platform Activity';
    }

    return 'Super Admin Overview';
  }

  private getHotelWorkspaceTitle(url: string): string {
    if (url.includes('/stay-view')) {
      return 'Stay View Workspace';
    }

    if (url.includes('/rooms')) {
      return 'Rooms Workspace';
    }

    if (url.includes('/reservations')) {
      return 'Reservation Workspace';
    }

    if (url.includes('/audit-logs')) {
      return 'Audit Log Workspace';
    }

    return 'Hotel PMS Workspace';
  }
}
