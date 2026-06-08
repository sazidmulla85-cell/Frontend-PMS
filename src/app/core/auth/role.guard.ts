import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';

import { AppRole, AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  constructor(
    private readonly authService: AuthService,
    private readonly router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    const session = this.authService.getSnapshot();
    const allowedRoles = (route.data['roles'] as AppRole[] | undefined) ?? [];

    if (!session) {
      return this.router.createUrlTree(['/auth/login']);
    }

    if (allowedRoles.length === 0 || allowedRoles.includes(session.role)) {
      return true;
    }

    return this.router.createUrlTree([
      session.role === 'super_admin' ? '/super-admin' : '/dashboard'
    ]);
  }
}
