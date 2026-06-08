import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { PropertySettingsPageComponent } from './pages/property-settings-page/property-settings-page.component';
import { RoomTypesPageComponent } from './pages/room-types-page/room-types-page.component';
import { RoomsSettingsPageComponent } from './pages/rooms-settings-page/rooms-settings-page.component';
import { UsersRolesPageComponent } from './pages/users-roles-page/users-roles-page.component';
import { SettingsRoutingModule } from './settings-routing.module';

@NgModule({
  declarations: [
    PropertySettingsPageComponent,
    RoomTypesPageComponent,
    RoomsSettingsPageComponent,
    UsersRolesPageComponent
  ],
  imports: [CommonModule, SettingsRoutingModule]
})
export class SettingsModule {}

