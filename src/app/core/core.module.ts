import { CommonModule } from '@angular/common';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { AuthInterceptor } from './auth/auth.interceptor';
import { AppShellComponent } from './layout/app-shell/app-shell.component';
import { HeaderComponent } from './layout/header/header.component';
import { SidebarComponent } from './layout/sidebar/sidebar.component';

@NgModule({
  declarations: [AppShellComponent, HeaderComponent, SidebarComponent],
  imports: [CommonModule, HttpClientModule, RouterModule],
  exports: [AppShellComponent, HeaderComponent, SidebarComponent],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ]
})
export class CoreModule {}
