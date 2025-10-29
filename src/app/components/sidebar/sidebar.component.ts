import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { PanelMenuModule } from 'primeng/panelmenu';
import { DividerModule } from 'primeng/divider';
import { TokenService } from '../../services/token.service';
import { SidebarService } from '../../services/sidebar.service';

type MenuItem = {
  label: string;
  icon: string;
  route: string;
};

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterModule, DividerModule, CommonModule, PanelMenuModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css',
})
export class SidebarComponent implements OnInit {

  tokenService = inject(TokenService);
  sidebarService = inject(SidebarService);

  userNavigation: MenuItem[] = [
    {
      label: 'Timesheet',
      icon: 'pi pi-stopwatch',
      route: '/dashboard/track',
    },
    {
      label: 'Reports',
      icon: 'pi pi-chart-bar',
      route: '/dashboard/reports',
    },
  ];
  adminNavigation: MenuItem[] = [
    {
      label: 'Clients',
      icon: 'pi pi-folder',
      route: '/dashboard/clients',
    },
    {
      label: 'Projets',
      icon: 'pi pi-briefcase',
      route: '/dashboard/projects',
    },
    {
      label: 'Utilisateurs',
      icon: 'pi pi-users',
      route: '/dashboard/users',
    },
  ];

  userRole = this.tokenService.getRoles();

  ngOnInit() {}
  // Control Sidebar
  open() {
    this.sidebarService.open();
  }

  close() {
    this.sidebarService.close();
  }
}
