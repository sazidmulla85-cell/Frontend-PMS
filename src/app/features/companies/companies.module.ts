import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { SharedModule } from '../../shared/shared.module';
import { CompaniesRoutingModule } from './companies-routing.module';
import { CompaniesPageComponent } from './pages/companies-page/companies-page.component';

@NgModule({
  declarations: [CompaniesPageComponent],
  imports: [CommonModule, FormsModule, SharedModule, CompaniesRoutingModule]
})
export class CompaniesModule {}
