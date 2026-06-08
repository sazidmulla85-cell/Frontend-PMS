import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { SuperAdminRoutingModule } from './super-admin-routing.module';
import { ActivityPageComponent } from './pages/activity-page/activity-page.component';
import { BillingPageComponent } from './pages/billing-page/billing-page.component';
import { OnboardingPageComponent } from './pages/onboarding-page/onboarding-page.component';
import { OverviewPageComponent } from './pages/overview-page/overview-page.component';
import { PlansPageComponent } from './pages/plans-page/plans-page.component';
import { PropertiesPageComponent } from './pages/properties-page/properties-page.component';
import { ReportsPageComponent } from './pages/reports-page/reports-page.component';
import { SupportPageComponent } from './pages/support-page/support-page.component';

@NgModule({
  declarations: [
    OverviewPageComponent,
    PropertiesPageComponent,
    BillingPageComponent,
    PlansPageComponent,
    ReportsPageComponent,
    SupportPageComponent,
    OnboardingPageComponent,
    ActivityPageComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    SharedModule,
    SuperAdminRoutingModule
  ]
})
export class SuperAdminModule {}
