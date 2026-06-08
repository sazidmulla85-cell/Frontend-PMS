import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { ActivityPageComponent } from './pages/activity-page/activity-page.component';
import { BillingPageComponent } from './pages/billing-page/billing-page.component';
import { OnboardingPageComponent } from './pages/onboarding-page/onboarding-page.component';
import { OverviewPageComponent } from './pages/overview-page/overview-page.component';
import { PlansPageComponent } from './pages/plans-page/plans-page.component';
import { PropertiesPageComponent } from './pages/properties-page/properties-page.component';
import { ReportsPageComponent } from './pages/reports-page/reports-page.component';
import { SupportPageComponent } from './pages/support-page/support-page.component';

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'overview' },
  { path: 'overview', component: OverviewPageComponent },
  { path: 'properties', component: PropertiesPageComponent },
  { path: 'billing', component: BillingPageComponent },
  { path: 'plans', component: PlansPageComponent },
  { path: 'reports', component: ReportsPageComponent },
  { path: 'support', component: SupportPageComponent },
  { path: 'onboarding', component: OnboardingPageComponent },
  { path: 'activity', component: ActivityPageComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SuperAdminRoutingModule {}
