import { Component } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  credentials = {
    identifier: '',
    password: ''
  };

  errorMessage = '';

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router
  ) {}

  login(): void {
    this.errorMessage = '';
    this.authService
      .login(this.credentials.identifier, this.credentials.password)
      .subscribe({
        next: (session) => {
          this.router.navigate([
            session.role === 'super_admin' ? '/super-admin' : '/dashboard'
          ]);
        },
        error: (error) => {
          this.errorMessage =
            error?.error?.message ??
            (error instanceof Error ? error.message : 'Unable to sign in right now.');
        }
      });
  }
}
