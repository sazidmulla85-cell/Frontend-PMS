import { Routes } from '@angular/router';

import { AuthGuard } from './core/auth/auth.guard';
import { RoleGuard } from './core/auth/role.guard';
import { SubscriptionGuard } from './core/auth/subscription.guard';
import { AppShellComponent } from './core/layout/app-shell/app-shell.component';

export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth.module').then((module) => module.AuthModule)
  },
  {
    path: '',
    component: AppShellComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'dashboard',
        canActivate: [RoleGuard],
        data: { roles: ['hotel_owner'] },
        loadChildren: () =>
          import('./features/dashboard/dashboard.module').then(
            (module) => module.DashboardModule
          )
      },
      {
        path: 'stay-view',
        canActivate: [RoleGuard, SubscriptionGuard],
        data: { roles: ['hotel_owner'] },
        loadChildren: () =>
          import('./features/stay-view/stay-view.module').then(
            (module) => module.StayViewModule
          )
      },
      {
        path: 'rooms',
        canActivate: [RoleGuard, SubscriptionGuard],
        data: { roles: ['hotel_owner'] },
        loadChildren: () =>
          import('./features/rooms/rooms.module').then((module) => module.RoomsModule)
      },
      {
        path: 'reservations',
        canActivate: [RoleGuard, SubscriptionGuard],
        data: { roles: ['hotel_owner'] },
        loadChildren: () =>
          import('./features/reservations/reservations.module').then(
            (module) => module.ReservationsModule
          )
      },
      {
        path: 'companies',
        canActivate: [RoleGuard, SubscriptionGuard],
        data: { roles: ['hotel_owner'] },
        loadChildren: () =>
          import('./features/companies/companies.module').then(
            (module) => module.CompaniesModule
          )
      },
      {
        path: 'audit-logs',
        canActivate: [RoleGuard, SubscriptionGuard],
        data: { roles: ['hotel_owner'], allowWhenSuspended: true },
        loadChildren: () =>
          import('./features/audit-logs/audit-logs.module').then(
            (module) => module.AuditLogsModule
          )
      },
      {
        path: 'super-admin',
        canActivate: [RoleGuard],
        data: { roles: ['super_admin'] },
        loadChildren: () =>
          import('./features/super-admin/super-admin.module').then(
            (module) => module.SuperAdminModule
          )
      },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' }
    ]
  },
  { path: '', pathMatch: 'full', redirectTo: 'auth/login' },
  { path: '**', redirectTo: 'auth/login' }
];
