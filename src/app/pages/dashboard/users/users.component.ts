import { UsersService } from './../../../services/users.service';
import { Component, inject, OnInit, signal } from '@angular/core';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { SelectButtonModule } from 'primeng/selectbutton';
import { CommonModule } from '@angular/common';
import { TruncatePipe } from '../../../pipes/truncate.pipe';
import {
  type ModalActionType,
  ModalActions,
  RoleOptionType,
  StatusOptionType,
  roleOptions,
  statusOptions,
} from '../../../constants/constants';
import { UtilitiesModule } from '../../../utilities/utilities.module';
import { HelpersService } from '../../../utilities/helpers.service';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectsService } from '../../../services/projects.service';
import { ClientsService } from '../../../services/clients.service';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ToastService } from '../../../utilities/toast.service';
import { PreloaderSpinnerService } from '../../../services/preloader-spinner.service';

interface Client {
  clientId: number;
  name: string;
}
interface Project { 
  projectId: number;
  name: string;
}

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    TableModule,
    CommonModule,
    TruncatePipe,
    InputTextModule,
    DialogModule,
    ButtonModule,
    DividerModule,
    InputTextareaModule,
    TagModule,
    TooltipModule,
    UtilitiesModule,
    SelectButtonModule,
    FormsModule,
    ReactiveFormsModule,
    ToastModule,
  ],
  providers: [ ToastService, MessageService ],
  templateUrl: './users.component.html',
  styleUrl: './users.component.css',
})
export class UsersComponent implements OnInit {
  // Services:
  helperService = inject(HelpersService);
  usersService = inject(UsersService);
  projectsService = inject(ProjectsService);
  clientsService = inject(ClientsService);
  toastService = inject(ToastService);
  preloaderService = inject(PreloaderSpinnerService);
  

  // Table States:
  loading = false;
  totalRecords: number = 0; // total number of items
  page: number = 0; // current page
  size: number = 10; // number of items per page
  users: any[] = [];

  // Filter states:
  projectsOptions = signal<any[]>([]);
  clientsOptions = signal<any[]>([]);
  statusOptions: StatusOptionType[] = statusOptions;

  selectedClient: string = '';
  selectedProject: string = '';
  selectedStatus: string = '';
  searchQuery: string = '';

  // States:
  currentModalAction = signal<ModalActionType>(ModalActions.Close);
  selectedUser = signal<any>(null);
  roleOptions: RoleOptionType[] = roleOptions;

  // Assigned projects states:
  // select options
  assignClientsOptions: any[] = [];
  assignProjectsOptions = signal<any[]>([]);
  existingProjects= signal<any[]>([]);

  assignedClient: Client = {
    clientId: 0,
    name: '',
  };
  assignedProject: Project = {
    projectId: 0,
    name: '',
  };

  ngOnInit(): void {
    this.getAllUsers();
    this.getClientsOptions();
    this.getProjectsOptions();
    this.getClientsWithProjects();
  }
  resetForm() {
    this.addUserForm.reset({
      firstName: '',
      lastName: '',
      userPoste: '',
      roleType: '',
      matricule: '',
      phone: '',
      email: '',
      // password: '',
      status: 'ENABLED',
    });
    this.addUserForm.markAsPristine();
    this.addUserForm.markAsUntouched();
    this.addUserForm.updateValueAndValidity();
  }
  // user Form Validation
  addUserForm: FormGroup;
  // assign UserForm
  assignUserForm: FormGroup;
  constructor(private fb: FormBuilder) {
    this.addUserForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      userPoste: ['', Validators.required],
      roleType: ['', Validators.required],
      matricule: ['', Validators.required],
      phone: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      // password: ['', [Validators.required, Validators.minLength(8)]],
      status: ['ENABLED', Validators.required],
    });

    this.assignUserForm = this.fb.group({
      client: ['', Validators.required],
      project: ['', Validators.required],
    });
  }

  // Retrieve users from API
  getAllUsers(): void {
    this.preloaderService.show();
    this.loading = true;
    this.usersService
      .getAllUsers(this.page, this.size, this.searchQuery, this.selectedClient, this.selectedProject, this.selectedStatus)
      .subscribe({
        next: (data) => {
          this.users = data.content;
          this.totalRecords = data.totalElements;
          this.preloaderService.hide();
        },
        error: (err) => {
          console.error('Error fetching projects:', err);
          this.preloaderService.hide();
        },
        complete: () => {
          this.loading = false;
          this.preloaderService.hide();
        },
      });
  }

  // get clientsOptions from service
  getClientsOptions() {
    this.clientsService.getClientsOptions().subscribe({
      next: (data) => this.clientsOptions.set(data),
      error: (err) => console.log(err),
    });
  }

  // get projectsOptions from service
  getProjectsOptions() {
    this.projectsService.getProjectsOptions().subscribe({
      next: (data) => this.projectsOptions.set(data),
      error: (err) => console.log(err),
    });
  }
  getClientsWithProjects() {
    this.clientsService.getClientsWithProjects().subscribe({
      // next: (data) => this.assignClientsOptions = data ,
      next: (data) =>  this.assignClientsOptions = data,
      error: (err) => console.log(err),
    });
  }

  // Table
  onPageChange(event: any) {
    this.page = event.first / event.rows;
    this.size = event.rows;
    this.getAllUsers();
  }

  // Close Any Modal & CleanUp
  closeModal() {
    this.currentModalAction.set(ModalActions.Close);
    // CleanUp
    this.selectedUser.set(null);
    this.resetForm();
    this.assignUserForm.reset({ client: '',project: ''});
  }

  // Add User
  openAddUserModal() {
    this.currentModalAction.set(ModalActions.Add);
  }

  addUser() {
    this.preloaderService.show();
    this.usersService.saveUser(this.addUserForm.value).subscribe({
      next: (res) => {
        this.preloaderService.hide();
        this.toastService.showSuccess("Utilisateur ajouté avec succès")
      },
      error: (err) => {
        this.preloaderService.hide();
        this.toastService.showError("Échec de l'ajout du utilisateur")
      },
      complete: () => {
        this.getAllUsers();
        this.closeModal();
        this.preloaderService.hide();
      },
    });
  }

  // Edit User
  openEditUserModal(user: any) {
    this.currentModalAction.set(ModalActions.Edit);
    this.selectedUser.set(user);
    this.addUserForm.patchValue(user);
  }

  editUser() {
    this.preloaderService.show();
    this.usersService
      .updateUser(this.selectedUser().userId, this.addUserForm.value)
      .subscribe({
        next: (res) => {
          this.users = this.users.map((user: any) => {
            if (user.userId === this.selectedUser().userId) {
              return res;
            }
            return user;
          });
          this.preloaderService.hide();
          this.toastService.showSuccess("utilisateur modifié avec succèsr");
        },
        error: (err) => {
          this.preloaderService.hide();
          this.toastService.showError("Échec de la modification du projet");
        },
        complete: () => {
          this.closeModal();
        },
      });
  }

  // View User
  openViewUserModal(user: any) {
    this.currentModalAction.set(ModalActions.View);
    this.selectedUser.set(user);
  }

  viewUser() {
    console.log('View', this.selectedUser());
    this.closeModal();
  }

  // delete User
  openDeleteUserModal(user: any) {
    this.currentModalAction.set(ModalActions.Delete);
    this.selectedUser.set(user);
  }

  deleteUser() {
    this.preloaderService.show();
    this.usersService.deleteUser(this.selectedUser().userId).subscribe({
      next: (res) => {
        this.users = this.users.filter((user: any) => user.userId !== this.selectedUser().userId);
        this.preloaderService.hide();
        this.toastService.showSuccess("Utilisateur supprimé avec succès");
      },
      error: (err) => {
        this.closeModal();
        this.preloaderService.hide();
        this.toastService.showError("Échec de la suppression du utilisateur");
      },
      complete: () => {
        this.closeModal();
      },
    });
  }
  // handle Search
  onSearch() {
    this.page = 0;
    this.getAllUsers();
  }

  // handle filter by Client
  onClientChange(event: any) {
    this.selectedClient = event.value;
    this.page = 0;
    this.getAllUsers();
  }
  // handle filter by Project
  onProjectChange(event: any) {
    this.selectedProject = event.value;
    this.page = 0;
    this.getAllUsers();
  }
  // handle filter by status
  onStatusChange(event: any) {
    this.selectedStatus = event.value;
    this.page = 0;
    this.getAllUsers();
  }

  // handle Assign modal
  openAssignProjectToUserModal(user: any) {
    this.currentModalAction.set(ModalActions.Assign);
    this.selectedUser.set(user);
    this.existingProjects.set(this.selectedUser().projects);
  }
  onModalClientChange(event: any) {
    const target = event.target as HTMLSelectElement; // Casting the event target
    const selectedText = target.options[target.selectedIndex].text;
    // handle projectsOption based on selected clientoption
    const projects = this.assignClientsOptions.find((client: any) => client.clientId === +target.value).projects;
    this.assignProjectsOptions.set(projects);

    this.assignedClient = { clientId: +target.value, name: selectedText };
  }
  onModalProjectChange(event: any) {
    const target = event.target as HTMLSelectElement; // Casting the event target
    const selectedText = target.options[target.selectedIndex].text;
    this.assignedProject = { projectId: +target.value, name: selectedText };
  }

  assignProjectToUser() {
    if (this.assignedProject && this.assignedClient) {
      const projectAlreadyExists = this.existingProjects().some(
        (existingProject) => existingProject.projectId === this.assignedProject.projectId
      );
      if (!projectAlreadyExists) {
        this.existingProjects.update(prjects => [...prjects, { ...this.assignedProject, client: this.assignedClient }]);
        this.assignUserForm.reset({ client: '',project: ''});
      }
    }
  }
  
  assignUserToProject() {
    this.preloaderService.show();
    this.usersService.assignUserToProject(this.selectedUser().userId, { projects : this.existingProjects()}).subscribe({
      next: (res) => {
        this.getAllUsers();
        this.preloaderService.hide();
        this.toastService.showSuccess("Assignation effectuée avec succès");
      },
      error: (err) => {
        this.closeModal();
        this.preloaderService.hide();
        this.toastService.showError("Échec de l'assignation du projet");
      },
      complete: () => this.closeModal(),
    })
  }

  removeProject(project: any) {
    this.existingProjects.set(this.existingProjects().filter((p: any) => p.projectId !== project.projectId));
  }

  exportToExcel() {
    this.preloaderService.show();
    this.usersService.exportUsers(this.searchQuery, this.selectedClient, this.selectedProject, this.selectedStatus).subscribe({
      next: (res) => {
        const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'ulilisateurs.xlsx';
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        this.preloaderService.hide();
        this.toastService.showError("Échec de l'exportation des clients");
      },
      complete: () => this.preloaderService.hide()
    });
  }
}

