import { ToastService } from '../../../utilities/toast.service';
import { Project } from './../../../services/projects.service';
import { Component, inject, OnInit, signal } from '@angular/core';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { DividerModule } from 'primeng/divider';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { CommonModule } from '@angular/common';
import { TruncatePipe } from '../../../pipes/truncate.pipe';
import {
  type ModalActionType,
  ModalActions,
  TypeProjectOptionType,
  typeProjectOptions,
} from '../../../constants/constants';
import { UtilitiesModule } from '../../../utilities/utilities.module';
import { HelpersService } from '../../../utilities/helpers.service';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { SelectButtonModule } from 'primeng/selectbutton';
import { MultiSelectModule } from 'primeng/multiselect';
import { ProjectsService } from '../../../services/projects.service';
import { UsersService } from '../../../services/users.service';
import { ClientsService } from '../../../services/clients.service';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { PreloaderSpinnerService } from '../../../services/preloader-spinner.service';


@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [
    TableModule,
    CommonModule,
    TruncatePipe,
    InputTextModule,
    DialogModule,
    DividerModule,
    InputTextareaModule,
    TagModule,
    TooltipModule,
    UtilitiesModule,
    ReactiveFormsModule,
    SelectButtonModule,
    MultiSelectModule,
    ToastModule,
    FormsModule
  ],
  providers: [ ToastService, MessageService ],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.css',
})
export class ProjectsComponent implements OnInit {

  // Services:
  helpersService = inject(HelpersService);
  projetsService = inject(ProjectsService);
  usersService = inject(UsersService);
  clientsService = inject(ClientsService);
  messageService = inject(MessageService);
  toastService = inject(ToastService);
  preloaderService = inject(PreloaderSpinnerService);

  // navbar states:
  selectedType: string = '';
  selectedClient: string = '';
  searchQuery: string = '';

  
  // select Options:
  projectTypeOptions: TypeProjectOptionType[] = typeProjectOptions;
  clientsOptions: any[] = [];
  usersOptions : any[] = [];

  // modal states:
  currentModalAction = signal<ModalActionType>(ModalActions.Close);
  modalSelectedClient = signal<string | null>(null);
  selectedProject = signal<any>(null);


  // table States:
  first = signal<number>(0);
  rows = signal<number>(10);
  loading = false;
  totalRecords: number = 0; // total number of items
  page: number = 0; // current page
  size: number = 10; // number of items per page
  projects: any[] = []; // all projects


  // Project Form Validation
  projetForm: FormGroup;
  constructor(private fb: FormBuilder) {
    this.getAllProjects();
    this.projetForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: ['', [Validators.required]],
      clientId: ['', [Validators.required]],
      users: ['', Validators.required],
      type: ['INTERN_PROJECT', Validators.required]
    })
  }

  resetForm() {
    this.projetForm.reset(
      {
        name: '',
        description: '',
        clientId: '',
        users: '',
        type: 'INTERN_PROJECT'
      }
    );
    this.projetForm.markAsPristine();
    this.projetForm.markAsUntouched();
    this.projetForm.updateValueAndValidity();
  }
  ngOnInit(): void {
    this.getUsersOptions();
    this.getClientsOptions();
  }

  // Project Table
  onPageChange(event: any) {
    this.page = event.first / event.rows;
    this.size = event.rows;
    this.getAllProjects();
  }


  // Close Any Modal & CleanUp
  closeModal() {
    this.currentModalAction.set(ModalActions.Close);
    // CleanUp
    this.selectedProject.set(null);
    this.projetForm.get('status')?.enable();
    this.projetForm.get('users')?.enable();
    this.resetForm();
  }
  // get usersOptions from service
  getUsersOptions() {
    this.usersService.getUsersOptions().subscribe({
      next: (data) => this.usersOptions = data,
      error: (err) => console.log(err),
    });
  }

  // get clientsOptions from service
  getClientsOptions() {
    this.clientsService.getClientsOptions().subscribe({
      next: (data) => this.clientsOptions = data ,
      error: (err) => console.log(err) ,
    });
  }

  // get all Projects:
  getAllProjects() {
    this.preloaderService.show();
    this.loading = true;
    this.projetsService.getProjects(this.page, this.size, this.searchQuery, this.selectedClient, this.selectedType ).subscribe({
      next: (data) => {
        this.projects = data.content;
        this.totalRecords = data.totalElements;
        this.preloaderService.hide();
      },
      error: (err) => {
        console.log(err);
        this.toastService.showError("Échec de la récupération des projets");
        this.preloaderService.hide();
      },
      complete: () => {
        this.loading = false;
        this.preloaderService.hide();
      }
    })
  }
  // Add Project
  openAddProjectModal() {
    this.currentModalAction.set(ModalActions.Add);
  }

  addProject() {
    this.preloaderService.show();
    this.projetsService.saveProject(this.projetForm.value).subscribe({
      next: (res) =>  this.toastService.showSuccess("Projet ajouté avec succès"), 
      error: (err) => {
        this.preloaderService.hide();
        this.toastService.showError("Échec de l'ajout du projet")
      },
      complete: () => {
        this.getAllProjects();
        this.closeModal();
        this.preloaderService.hide();
      }
    });
  }

  // transform users data for to fit the component requirement
  transformUsers(users: any[]): { fullName: string }[] {
    return users.map(user => ({
      fullName: `${user.firstName} ${user.lastName}`,
      userId : user.userId
    }));
  }

  // Edit Project
  openEditProjectModal(project: any) {
    this.currentModalAction.set(ModalActions.Edit);
    const updatedUsers = this.transformUsers(project?.users);
    const updateProject = { ...project, users: updatedUsers , clientId: project?.client.clientId };
    this.selectedProject.set(updateProject);
    this.projetForm.patchValue(updateProject);
  }

  editProject() {
    this.preloaderService.show();
    this.projetsService.updateProject(this.selectedProject().projectId, this.projetForm.value).subscribe({
      next: (res) => {
        this.projects = this.projects.map((project: any) => {
          if (project.projectId === this.selectedProject().projectId) return res;
          return project;
        })
        this.preloaderService.hide();
        this.toastService.showSuccess("Projet modifié avec succès");
      },
      error: (err) => {
        this.preloaderService.hide();
        this.toastService.showError("Échec de la modification du projet");
      }, 
      complete: () => {
        this.closeModal();
      }
    });
  }

  // View project
  openViewProjectModal(project: any) {
    this.currentModalAction.set(ModalActions.View);
    const updatedUsers = this.transformUsers(project?.users);
    const updateProject = { ...project, users: updatedUsers , clientId: project?.client.clientId };
    this.selectedProject.set(updateProject);
    this.projetForm.patchValue(updateProject);
    this.projetForm.get('status')?.disable();
    this.projetForm.get('users')?.disable();
  }

  // Delete Project
  openDeleteProjecModal(project: any) {
    this.currentModalAction.set(ModalActions.Delete);
    this.selectedProject.set(project);
  }

  deleteProject() {
    this.preloaderService.show();
    this.projetsService.deleteProject(this.selectedProject().projectId).subscribe({
      next: (res) => {
        this.projects = this.projects.filter((project: Project) => project.projectId !== this.selectedProject().projectId);
        this.preloaderService.hide();
        this.toastService.showSuccess("Projet supprimé avec succès");
      },
      error: (err) => {
        this.closeModal();
        this.preloaderService.hide();
        this.toastService.showError("Échec de la suppression du projet");
      },
      complete: () => {
        this.closeModal();
      }
    })
  }

    // handle Search
    onSearch() {
      this.page = 0;
      this.getAllProjects();
    }
  
    // handle filter by Client
    onClientChange(event : any) {
      this.selectedClient = event.value;
      this.page = 0;
      this.getAllProjects();
    }
    // handle filter by Type
    onTypeChange(event : any) {
      this.selectedType = event.value;
      this.page = 0;
      this.getAllProjects();
    }

    exportProjects() {
      this.preloaderService.show();
      this.projetsService.exportProjects(this.searchQuery, this.selectedClient, this.selectedType).subscribe({
        next: (data) => {
          const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'projets.xlsx';
          a.click();
          window.URL.revokeObjectURL(url);
        },
        error: (err) => {
          this.preloaderService.hide();
          this.toastService.showError("Échec de l'exportation des projets");
        },
        complete: () => this.preloaderService.hide()
      });
    }
}
