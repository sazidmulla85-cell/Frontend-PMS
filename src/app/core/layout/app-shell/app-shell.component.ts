import { Component } from '@angular/core';
import { Observable, map } from 'rxjs';

import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-app-shell',
  templateUrl: './app-shell.component.html',
  styleUrls: ['./app-shell.component.scss']
})
export class AppShellComponent {
  readonly isSuperAdmin$: Observable<boolean>;

  constructor(private readonly authService: AuthService) {
    this.isSuperAdmin$ = this.authService.session$.pipe(
      map((session) => session?.role === 'super_admin')
    );
  }
}
