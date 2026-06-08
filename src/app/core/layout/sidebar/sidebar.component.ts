import { Component } from '@angular/core';
import { Router } from '@angular/router';

import { AppRole, AppSession, AuthService } from '../../auth/auth.service';

interface NavItem {
  label: string;
  link: string;
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent {
  readonly ownerNavItems: NavItem[] = [
    { label: 'Dashboard', link: '/dashboard' },
    { label: 'Stay View', link: '/stay-view' },
    { label: 'Rooms', link: '/rooms' },
    { label: 'Reservations', link: '/reservations' },
    { label: 'Companies', link: '/companies' },
    { label: 'Audit Logs', link: '/audit-logs' }
  ];

  readonly superAdminNavItems: NavItem[] = [
    { label: 'Overview', link: '/super-admin/overview' },
    { label: 'Properties', link: '/super-admin/properties' },
    { label: 'Billing', link: '/super-admin/billing' },
    { label: 'Plans', link: '/super-admin/plans' },
    { label: 'Support', link: '/super-admin/support' },
    { label: 'Reports', link: '/super-admin/reports' },
    { label: 'Onboarding', link: '/super-admin/onboarding' },
    { label: 'Platform Activity', link: '/super-admin/activity' }
  ];

  session: AppSession | null = null;

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router
  ) {
    this.session = this.authService.getSnapshot();

    this.authService.session$.subscribe((session) => {
      this.session = session;
    });
  }

  get isSuperAdmin(): boolean {
    return this.session?.role === 'super_admin';
  }

  get brandTitle(): string {
    return this.isSuperAdmin ? 'PMS Control' : 'Hotel PMS';
  }

  get brandSubtitle(): string {
    return this.isSuperAdmin
      ? 'Platform admin workspace'
      : this.session?.propertyName ?? 'Angular frontend scaffold';
  }

  get navItems(): NavItem[] {
    return this.getItemsForRole(this.session);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  private getItemsForRole(session: AppSession | null): NavItem[] {
    if (session?.role === 'super_admin') {
      return this.superAdminNavItems;
    }

    if (session?.propertyActive === false || session?.subscriptionStatus === 'SUSPENDED') {
      return this.ownerNavItems.filter(
        (item) => item.link === '/dashboard' || item.link === '/audit-logs'
      );
    }

    return this.ownerNavItems;
  }
}
