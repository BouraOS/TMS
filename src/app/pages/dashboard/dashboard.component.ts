import { Component, inject, OnInit, signal} from '@angular/core';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';
import { Router, RouterOutlet } from '@angular/router';
import { AvatarModule } from 'primeng/avatar';
import { MenuItem } from 'primeng/api';
import { MenuModule } from 'primeng/menu';
import { AuthService } from '../../services/auth.service';
import { SpinnerComponent } from "../../components/preloder/spinner.component";
import { CommonModule } from '@angular/common';
import { SidebarService } from '../../services/sidebar.service';
import { TokenService } from '../../services/token.service';
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [SidebarComponent, AvatarModule, RouterOutlet, MenuModule, SpinnerComponent, CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  authService = inject(AuthService);
  tokenService = inject(TokenService);
  router: Router = inject(Router);
  sidebarService = inject(SidebarService);
  username = signal<string>('');
  avatar = signal<string>('');

  ngOnInit(): void {
    this.username.set(this.authService.getUserName());
    this.avatar.set(this.tokenService.getRoles().includes('ADMIN') ? 'assets/svg/admin.svg' : 'assets/svg/profile.svg');
  }

  items: MenuItem[] = [
    // {
    //   label: 'Profil',
    // },
    {
      label: 'Déconnecter',
      command: () => {
        this.authService.logout();
      },
    },
  ];

  openSidebar() {
    this.sidebarService.open();
  }

  closeSidebar() {
    this.sidebarService.close();
  }
}
