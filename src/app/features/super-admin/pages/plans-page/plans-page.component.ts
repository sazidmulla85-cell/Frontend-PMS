import { Component, OnInit } from '@angular/core';

import {
  PlatformPlan,
  SuperAdminService,
  UpdatePlatformPlanPayload
} from '../../services/super-admin.service';

@Component({
  selector: 'app-super-admin-plans-page',
  templateUrl: './plans-page.component.html',
  styleUrls: ['./plans-page.component.scss']
})
export class PlansPageComponent implements OnInit {
  plans: PlatformPlan[] = [];
  selectedPlan: PlatformPlan | null = null;
  isLoading = true;
  isSaving = false;
  errorMessage = '';
  successMessage = '';
  editForm: UpdatePlatformPlanPayload = {
    name: '',
    includedRooms: 1,
    baseMonthlyAmount: 0,
    perRoomAmount: 0,
    description: '',
    modules: [],
    active: true
  };

  constructor(private readonly superAdminService: SuperAdminService) {
    this.plans = this.superAdminService.getPlansSnapshot();
    this.superAdminService.plans$.subscribe((plans) => {
      this.plans = plans;
    });
  }

  ngOnInit(): void {
    this.superAdminService.loadPlans().subscribe({
      next: () => {
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load platform plans from the backend.';
        this.isLoading = false;
      }
    });
  }

  openPlan(plan: PlatformPlan): void {
    this.selectedPlan = plan;
    this.successMessage = '';
    this.errorMessage = '';
    this.editForm = {
      name: plan.name,
      includedRooms: plan.includedRooms,
      baseMonthlyAmount: plan.baseMonthlyAmount,
      perRoomAmount: plan.perRoomAmount,
      description: plan.description,
      modules: [...plan.modules],
      active: plan.active
    };
  }

  toggleModule(module: string, checked: boolean): void {
    this.editForm.modules = checked
      ? [...this.editForm.modules, module].filter(
          (value, index, values) => values.indexOf(value) === index
        )
      : this.editForm.modules.filter((value) => value !== module);
  }

  savePlan(): void {
    if (!this.selectedPlan || this.isSaving) {
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.superAdminService.updatePlan(this.selectedPlan.id, this.editForm).subscribe({
      next: (plan) => {
        this.selectedPlan = plan;
        this.openPlan(plan);
        this.successMessage = `${plan.name} was updated successfully.`;
        this.isSaving = false;
      },
      error: (error) => {
        this.errorMessage = error?.error?.message ?? 'Unable to update the selected plan.';
        this.isSaving = false;
      }
    });
  }

  get allModules(): string[] {
    return Array.from(new Set(this.plans.flatMap((plan) => plan.modules))).sort();
  }
}
