import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss']
})
export class ForgotPasswordComponent implements OnInit {
  readonly requestModel = {
    email: ''
  };

  readonly resetModel = {
    newPassword: '',
    confirmPassword: ''
  };

  resetToken = '';
  resetMode = false;
  submitting = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private readonly authService: AuthService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.resetToken = params.get('token')?.trim() ?? '';
      this.resetMode = this.router.url.includes('/reset-password');
      this.successMessage = '';
      this.errorMessage = '';
    });
  }

  submitRequest(): void {
    this.submitting = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.authService.requestPasswordReset(this.requestModel.email).subscribe({
      next: (response) => {
        this.submitting = false;
        this.successMessage = response.message;
      },
      error: (error) => {
        this.submitting = false;
        this.errorMessage =
          error?.error?.message ??
          (error instanceof Error ? error.message : 'Unable to request password reset right now.');
      }
    });
  }

  submitReset(): void {
    this.submitting = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.authService
      .resetPassword(
        this.resetToken,
        this.resetModel.newPassword,
        this.resetModel.confirmPassword
      )
      .subscribe({
        next: (response) => {
          this.submitting = false;
          this.successMessage = response.message;
          this.resetModel.newPassword = '';
          this.resetModel.confirmPassword = '';
        },
        error: (error) => {
          this.submitting = false;
          this.errorMessage =
            error?.error?.message ??
            (error instanceof Error ? error.message : 'Unable to reset password right now.');
        }
      });
  }
}
