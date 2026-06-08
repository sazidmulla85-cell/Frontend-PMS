import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { PropertySettingsPageComponent } from './pages/property-settings-page/property-settings-page.component';
import { RoomTypesPageComponent } from './pages/room-types-page/room-types-page.component';
import { RoomsSettingsPageComponent } from './pages/rooms-settings-page/rooms-settings-page.component';
import { UsersRolesPageComponent } from './pages/users-roles-page/users-roles-page.component';

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'property' },
  { path: 'property', component: PropertySettingsPageComponent },
  { path: 'room-types', component: RoomTypesPageComponent },
  { path: 'rooms', component: RoomsSettingsPageComponent },
  { path: 'users-roles', component: UsersRolesPageComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SettingsRoutingModule {}

