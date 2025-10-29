import { ProjectsService } from '../../../services/projects.service';
import { Component, inject, OnInit, signal } from '@angular/core';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { InputTextModule } from 'primeng/inputtext';
import { CommonModule } from '@angular/common';
import { TruncatePipe } from '../../../pipes/truncate.pipe';
import { UtilitiesModule } from '../../../utilities/utilities.module';
import {
  DateUtilityService,
  type DayOfWeek,
} from '../../../utilities/date-utility.service';
import { AbstractControl, FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { format, addWeeks, subWeeks, startOfWeek, endOfWeek, addDays, isWithinInterval, subDays } from 'date-fns';
import { TooltipModule } from 'primeng/tooltip';
import { ClientsService } from '../../../services/clients.service';
import { TasksService } from '../../../services/tasks.service';
import { MultiSelectModule } from 'primeng/multiselect';
import { UsersService } from '../../../services/users.service';
import { ToastService } from '../../../utilities/toast.service';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { debounceTime, Subscription } from 'rxjs';
import { PreloaderSpinnerService } from '../../../services/preloader-spinner.service';
import { TokenService } from '../../../services/token.service';

const ModalActions = {
  Close: 'Close',
  Add: 'Add',
  Edit: 'Edit',
  View: 'View',
  Delete: 'Delete',
} as const;

type ModalAction = keyof typeof ModalActions;

@Component({
  selector: 'app-tracking',
  standalone: true,
  imports: [
    TableModule,
    CommonModule,
    TruncatePipe,
    UtilitiesModule,
    InputTextModule,
    DialogModule,
    ButtonModule,
    DividerModule,
    InputTextareaModule,
    FormsModule,
    TooltipModule,
    ReactiveFormsModule,
    MultiSelectModule,
    ToastModule,
  ],
  providers: [ToastService, MessageService ],
  templateUrl: './tracking.component.html',
  styleUrl: './tracking.component.css',
})
export class TrackingComponent implements OnInit {
  // Services:
  dateUtility = inject(DateUtilityService);
  projectsService = inject(ProjectsService);
  clientsService = inject(ClientsService);
  tasksService = inject(TasksService);
  userService = inject(UsersService);
  messageService = inject(MessageService);
  toastService = inject(ToastService);
  preloaderService = inject(PreloaderSpinnerService);
  tokenService = inject(TokenService);

  userId = localStorage.getItem('userId') || '';
  userRole = this.tokenService.getRoles();

  // Range States:
  weekRange = signal<DayOfWeek[]>([]);
  currentStartDate: Date;
  currentEndDate: Date;
  rangeLabel = signal<string>('');

  
  // search bar states:
  searchQuery: string = '';
  employeeName: string = '';
  searchControl = new FormControl('');
  subscription: Subscription | null = null;

  // Filter states:
  projectsOptions= signal<any[]>([]);
  clientsOptions= signal<any[]>([]);

  selectedClient: string = '';
  selectedProject: string = '';
  
  // table States:
  loading = signal<boolean>(false);
  totalRecords: number = 0; // total number of items
  numberOfElements: number = 0;
  page: number = 0; // current page
  size: number = 10; // number of items per page
  tasks = signal<any[]>([]); // all tasks

  // table pagination
  onPageChange(event: any) {
    this.page = event.first / event.rows;
    this.size = event.rows;
    this.getAllTasks();
  }

  // modal states
  currentModalAction = signal<ModalAction>(ModalActions.Close);
  selectedTask = signal<any>(null);




  // get hours for day
  weekDays = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'];
  daysOfWeek: any = {};
  totalHoursDaily: any = {};
  totalHoursPerWeek: string = '00:00 h';

  getHoursForDay(task: any, day: string): string {
    const hours = task.timeline.find((timeline: { date: string }) => timeline.date === day)?.hours;
    return hours ? hours : '00:00';
  }
  formatFrenchDate(date: string): string {
    return this.dateUtility.formatFrenchDate(date);
  }

  // task Form Validation
  tasksForm: FormGroup;

  // Liste des durées existantes
  timelines: { date: string, hours: string }[] = []; // Tableau pour stocker les valeurs

  constructor(private fb: FormBuilder) {
    this.tasksForm = this.fb.group({
      taskName: ['', [Validators.required, Validators.minLength(2)]],
      taskDescription: ['', [Validators.required]],
      projectId: ['', [Validators.required]],
      date: ['', Validators.required],  // Champ unique pour la date
      hours: ['', [Validators.required, this.timeRangeValidator]]  // Champ unique pour l'heure
    })
    this.currentStartDate = startOfWeek(new Date(), { weekStartsOn: 1 });
    this.currentEndDate = subDays(endOfWeek(this.currentStartDate, { weekStartsOn: 1 }), 2);
  }

  resetForm() {
    this.tasksForm.reset(
      {
        taskName: '',
        taskDescription: '',
        projectId: '',
        date: '',
        hours: ''
      }
    );
    this.tasksForm.markAsPristine();
    this.tasksForm.markAsUntouched();
    this.tasksForm.updateValueAndValidity();
  }

  ngOnInit(): void {
    this.weekRange.set(this.dateUtility.getWeekRangeArray(new Date()));
    this.updateCurrentRangeLabel();
    this.getAllTasks();
    // Debounce the search input with 300ms delay
    this.subscription = this.searchControl.valueChanges.pipe(
      debounceTime(2000)
    ).subscribe(searchTerm => {
      if (typeof searchTerm === 'string') {
        this.employeeName = searchTerm;
        this.getAllTasks();
      }
    });
    this.getProjectsOptions();
    this.getClientsOptions();
    this.currentRangeLabel();
  }

  // get projectsOptions from service
  getProjectsOptions() {
    if (this.userRole === 'ADMIN' || this.userRole === 'MANAGER') {
      this.projectsService.getProjectsOptions().subscribe({
        next: (data) => this.projectsOptions.set(data) ,
        error: (err) => console.log(err) ,
      })
    } else {
      this.projectsService.getProjectsOptionsById(this.userId).subscribe({
        next: (data) => this.projectsOptions.set(data) ,
        error: (err) => console.log(err),
      })
    }
  }

  // get clientsOptions from service
  getClientsOptions() {
    this.clientsService.getClientsOptions().subscribe({
      next: (data) => this.clientsOptions.set(data) ,
      error: (err) => console.log(err) ,
    });
  }

  // get all tasks
  getAllTasks() {
    this.preloaderService.show();
    const startDate = format(this.currentStartDate, 'yyyy-MM-dd');
    const endDate = format(this.currentEndDate, 'yyyy-MM-dd');

    let userId = (this.userRole === 'ADMIN' || this.userRole === 'MANAGER') ? '' : this.userId;

    this.loading.set(true);
    this.tasksService.getAllTasks(this.page, this.size, this.searchQuery, this.selectedProject, this.selectedClient, this.employeeName, startDate, endDate, userId).subscribe({
      next: (data) => {
        this.tasks.set(data.page.content);
        this.totalRecords = data.page.totalElements;
        this.daysOfWeek = data.daysOfWeek;
        this.numberOfElements = data.page.numberOfElements;
        this.totalHoursDaily = data.totalDailyHours;
        this.totalHoursPerWeek = this.sumHours(this.totalHoursDaily);
        this.preloaderService.hide();
      },
      error: (err) => {
        console.log(err);
        this.toastService.showError("Erreur lors de la récupération des tâches");
        this.preloaderService.hide();
      },
      complete: () => {
        this.loading.set(false);
        this.preloaderService.hide();
      },
    })
  }

  // Close Any Modal & CleanUp
  closeModal() {
    this.currentModalAction.set(ModalActions.Close);
    this.selectedTask.set(null);
    this.timelines = [];
    this.resetForm();
  }

  // Add Task
  openAddTaskModal() {
    this.currentModalAction.set(ModalActions.Add);
  }

  addTask() {
    const formData = {
      ...this.tasksForm.value,
      userId : this.userId,
      timeline: this.timelines,  // Inclure le tableau des durées dans les données soumises
    };
    // Envoyer les données au backend ici
    this.preloaderService.show();
    this.tasksService.saveTask(formData).subscribe({
      next: (res) =>  {
        this.preloaderService.hide();
        this.toastService.showSuccess("Tâche créée avec succès");
      }, 
      error: (err) => {
        this.preloaderService.hide();
        this.toastService.showError("Erreur lors de la création de la tâche");
        this.closeModal();
      },
      complete: () => {
        this.getAllTasks();
        this.closeModal()
        this.preloaderService.hide();
      }
    });
  }

  // Validateur personnalisé pour vérifier la plage horaire
  timeRangeValidator(control: AbstractControl): ValidationErrors | null {
    let time = control.value;
    if (!time) return null;

    const [hours, minutes] = time?.split(':').map(Number);
    if (hours < 0 || hours > 8 || (hours === 8 && minutes > 0)) {
      return { timeOutOfRange: true };
    }
    return null;
  }
  // Ajouter une nouvelle durée
  addTimeline() {
    const date = this.tasksForm.get('date')?.value;
    const hours = this.tasksForm.get('hours')?.value;
  
    if (this.tasksForm.get('hours')?.valid && date && hours) {
      // Check if the date already exists in the timelines array
      const exists = this.timelines.some(timeline => timeline.date === date);
  
      if (exists) {
        this.toastService.showWarning("La date sélectionnée existe déjà dans la liste.");
      } else {
        this.timelines.push({ date, hours: hours });
        this.tasksForm.patchValue({ date: '', hours: '' });
      }
    } else if (!this.tasksForm.get('hours')?.valid) {
      this.toastService.showWarning("L'heure doit être comprise entre 00:00 et 08:00.");
    } else {
      this.toastService.showWarning("Veuillez renseigner la date et l'heure.");
    }
  }

  // Supprimer une durée
  removeDuration(index: number) {
    this.timelines = this.timelines.filter((_, i) => i !== index);
  }


  // Edit Task
  openEditTaskModal(task: any) {
    this.currentModalAction.set(ModalActions.Edit);
    this.selectedTask.set({ ...task, projectId: task.projectId });
    this.tasksForm.patchValue(
      {
        taskName: task.taskName, 
        taskDescription: task.taskDescription, 
        projectId: task.projectId, 
        date : task.date || '',
        hours : task.hours || '',
      }
    );
    this.timelines = task.timeline || [];
  }

  editTask() {
    const formData = {
      ...this.tasksForm.value,
      userId : this.userId,
      timeline: this.timelines,  // Inclure le tableau des durées dans les données soumises
    };
    this.preloaderService.show();
    this.tasksService.updateTask(this.selectedTask().taskId, formData).subscribe({
      next: (res) =>  {
        this.preloaderService.hide();
        this.toastService.showSuccess("Tâche modifiée avec succès");
      },
      error: (err) =>{
        this.preloaderService.hide();
        this.toastService.showError("Erreur lors de la modification de la tâche");
      },
      complete: () => {
        this.getAllTasks();
        this.closeModal();
        this.preloaderService.hide();
      }
    })
  }

  // View Task
  openViewTaskModal(task: any) {
    this.currentModalAction.set(ModalActions.View);
    this.timelines = task.timeline || [];
    this.selectedTask.set({ ...task, projectId: task.projectId });
    this.tasksForm.patchValue(
      {
        taskName: task.taskName, 
        taskDescription: task.taskDescription, 
        projectId: task.projectId, 
        date : task.date || '',
        hours : task.hours || '',
      }
    );
  }

  // Delete Task
  openDeleteTaskModal(task: any) {
    this.currentModalAction.set(ModalActions.Delete);
    this.selectedTask.set(task);
  }

  deleteTask() {
    this.preloaderService.show();
    this.tasksService.deleteTask(this.selectedTask().taskId).subscribe({
      next: (res) => {
        this.tasks.update( task => task.filter(t => t.taskId !== this.selectedTask().taskId) );
        this.preloaderService.show();
        this.toastService.showSuccess("Tâche supprimée avec succès");
      },
      error: (err) =>{
        this.preloaderService.hide();
        this.toastService.showError("Erreur lors de la suppression de la tâche")
      },
      complete: () => {
        this.getAllTasks();
        this.closeModal();
        this.preloaderService.hide();
      }
    })
  }

  // range week
  currentRangeLabel() {
    let label = 'Cette Semaine';
    const today = new Date();
    const startOfCurrentWeek = startOfWeek(today, { weekStartsOn: 1 });
    const endOfCurrentWeek = endOfWeek(today, { weekStartsOn: 1 });
    const startOfPreviousWeek = startOfWeek(addDays(today, -7), { weekStartsOn: 1 });
    const endOfPreviousWeek = endOfWeek(addDays(today, -7), { weekStartsOn: 1 });
    const currentWeekInterval = { start: startOfCurrentWeek, end: endOfCurrentWeek };
    const previousWeekInterval = { start: startOfPreviousWeek, end: endOfPreviousWeek };

    if (isWithinInterval(this.currentStartDate, previousWeekInterval) &&
      isWithinInterval(this.currentEndDate, previousWeekInterval)) {
      label = 'Semaine Dernière';
    } else if (!isWithinInterval(this.currentStartDate, currentWeekInterval) ||
      !isWithinInterval(this.currentEndDate, currentWeekInterval)) {
      label = 'Semaine';
    }

    this.rangeLabel.set(`${label}, ${format(this.currentStartDate, 'd MMM')} > ${format(this.currentEndDate, 'd MMM yyyy')}`);
  }

  updateCurrentRangeLabel(): void {
    // This function will update the date range label displayed
  }

  previousRange(): void {
    this.currentStartDate = subWeeks(this.currentStartDate, 1);
    this.currentEndDate = subDays(endOfWeek(this.currentStartDate, { weekStartsOn: 1 }), 2);
    this.currentRangeLabel();
    this.getAllTasks();
  }

  nextRange(): void {
    let today = new Date();
    if (this.currentEndDate < today ) {
    this.currentStartDate = addWeeks(this.currentStartDate, 1);
      this.currentEndDate = subDays(endOfWeek(this.currentStartDate, { weekStartsOn: 1 }), 2);
      this.currentRangeLabel();
      this.getAllTasks();
      
    }
  }

  // handle Search
  onSearch() {
    this.page = 0;
    this.getAllTasks();
  }

  // handle filter by Client
  onClientChange(event : any) {
    this.selectedClient = event.value;
    this.page = 0;
    this.getAllTasks();
  }
  // handle filter by project
  onProjectChange(event : any) {
    this.selectedProject = event.value;
    this.page = 0;
    this.getAllTasks();
  }
  // sum hours for week
  private sumHours(hoursObj: { [key: string]: string }): string {
    let totalMinutes = 0;

    for (const day in hoursObj) {
      const [hours, minutes] = hoursObj[day].split(':').map(Number);
      totalMinutes += hours * 60 + minutes;
    }

    const totalHours = Math.floor(totalMinutes / 60);
    const remainingMinutes = totalMinutes % 60;

    return `${String(totalHours).padStart(2, '0')}:${String(remainingMinutes).padStart(2, '0')}`;
  }
  // export tasks
  exportTasks() {
    const startDate = format(this.currentStartDate, 'yyyy-MM-dd');
    const endDate = format(this.currentEndDate, 'yyyy-MM-dd');
    this.preloaderService.show();
    const userId = (this.userRole === 'ADMIN' || this.userRole === 'MANAGER') ? '' : this.userId;
    this.tasksService.exportTasks(this.searchQuery, this.selectedProject, this.selectedClient, this.employeeName, startDate, endDate, userId).subscribe({
      next: (data) => {
        const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'taches.xlsx';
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
