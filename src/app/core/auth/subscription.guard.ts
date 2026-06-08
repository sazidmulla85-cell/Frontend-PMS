import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';

import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class SubscriptionGuard implements CanActivate {
  constructor(
    private readonly authService: AuthService,
    private readonly router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    const session = this.authService.getSnapshot();

    if (!session) {
      return this.router.createUrlTree(['/auth/login']);
    }

    if (session.role !== 'hotel_owner') {
      return true;
    }

    if (session.propertyActive === false || session.subscriptionStatus === 'SUSPENDED') {
      const allowWhenSuspended = Boolean(route.data['allowWhenSuspended']);
      return allowWhenSuspended ? true : this.router.createUrlTree(['/dashboard']);
    }

    return true;
  }
}
