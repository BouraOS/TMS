import { Routes } from '@angular/router';
import { TrackingComponent } from './tracking/tracking.component';
import { ReportsComponent } from './reports/reports.component';
import { DashboardComponent } from './dashboard.component';
import { ClientsComponent } from './clients/clients.component';
import { ProjectsComponent } from './projects/projects.component';
import { UsersComponent } from './users/users.component';
import { RoleGuard } from '../../guards/role.guard';

export const dashboardRoutes: Routes = [
  {
    path: '',
    component: DashboardComponent,
    children: [
      {
        path: 'track',
        title: 'Timeline Tracking',
        component: TrackingComponent,
        canActivate: [RoleGuard],
        data: { allowedRoles: ['ADMIN', 'DEVELOPER'] }
      },
      {
        path: 'reports',
        title: 'Timeline Reports',
        component: ReportsComponent,
        canActivate: [RoleGuard],
        data: { allowedRoles: ['ADMIN', 'DEVELOPER'] }
      },
      {
        path: 'clients',
        title: 'Clients Management',
        component: ClientsComponent,
        canActivate: [RoleGuard],
        data: { allowedRoles: ['ADMIN'] }
      },
      {
        path: 'projects',
        title: 'Projects Management',
        component: ProjectsComponent,
        canActivate: [RoleGuard],
        data: { allowedRoles: ['ADMIN'] }
      },
      {
        path: 'users',
        title: 'Users Management',
        component: UsersComponent,
        canActivate: [RoleGuard],
        data: { allowedRoles: ['ADMIN'] }
      },
    ],
  }
];
