import { Component, OnInit, inject, signal } from '@angular/core';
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
import { FormsModule } from '@angular/forms';
import { format, addWeeks, subWeeks, startOfWeek, endOfWeek, subDays, addDays, isWithinInterval } from 'date-fns';
import { TooltipModule } from 'primeng/tooltip';
import { ChartModule } from 'primeng/chart';
import { SelectButtonModule } from 'primeng/selectbutton';
import { hoverColors, backgroundColors, typeOptions, TypeOptionType } from '../../../constants/constants';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Chart } from 'chart.js';
import { ReportsService, Statistic, Report, HoursInfo, TasksInfo } from '../../../services/reports.service';
import { ClientsService } from '../../../services/clients.service';
import { ProjectsService } from '../../../services/projects.service';
import { ToastService } from '../../../utilities/toast.service';
import { PreloaderSpinnerService } from '../../../services/preloader-spinner.service';
import { TokenService } from '../../../services/token.service';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

Chart.register(ChartDataLabels);
@Component({
  selector: 'app-reports',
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
    ChartModule,
    SelectButtonModule,
    ToastModule,
  ],
  providers: [ToastService, MessageService],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css']
})
export class ReportsComponent implements OnInit {
  // Services:
  projectsService = inject(ProjectsService);
  clientsService = inject(ClientsService);
  dateUtility = inject(DateUtilityService);
  reportsService = inject(ReportsService);
  messageService = inject(MessageService);
  toastService = inject(ToastService);
  preloaderService = inject(PreloaderSpinnerService);
  tokenService = inject(TokenService);

  // States:
  weekRange = signal<DayOfWeek[]>([]);
  selectedProject: string = '';
  selectedClient: string = '';
  projectsOptions = signal<any[]>([]);
  clientsOptions = signal<any[]>([]);
  employeeName: string = '';
  employeModel: any;
  userId = localStorage.getItem('userId') || '';
  userRole = this.tokenService.getRoles();

  // Charts:
  hoursData: any;
  tasksData: any;
  options: any;
  hoursValue: string = 'CLIENTS';
  tasksValue: string = 'PROJECTS';
  typeOptions: TypeOptionType[] = typeOptions;

  // Range:
  currentStartDate: Date;
  currentEndDate: Date;
  rangeLabel = signal<string>('');

  // dates
  startDate: Date = new Date();
  endDate: Date = new Date();

  // Data:
  loading = false;
  statistics: Statistic = {} as Statistic;
  reports: Report = {} as Report;
  totalHours: number = 0;
  totalTasks: number = 0;
  documentStyle = getComputedStyle(document.documentElement);
  textColor = this.documentStyle.getPropertyValue('--text-color');
  hoursDataSet: any = {
    data: [],
    backgroundColor: [],
    hoverBackgroundColor: []
  };
  tasksDataSet: any = {
    data: [],
    backgroundColor: [],
    hoverBackgroundColor: []
  };
  hoursInfo: HoursInfo[] = [];
  tasksInfo: TasksInfo[] = [];

  private searchSubject: Subject<string> = new Subject();

  constructor() {
    this.currentStartDate = startOfWeek(new Date(), { weekStartsOn: 1 });
    this.currentEndDate = subDays(endOfWeek(this.currentStartDate, { weekStartsOn: 1 }), 2);
  }

  ngOnInit(): void {
    if (this.userRole === 'ADMIN' || this.userRole === 'MANAGER') {
      this.getStatistics();
      this.getClientsOptions();
    }
    this.getReports();
    this.getProjectsOptions();
    this.weekRange.set(this.dateUtility.getWeekRangeArray(new Date()));
    this.currentRangeLabel();
    this.searchSubject
      .pipe(
        debounceTime(1300),
        distinctUntilChanged()
      )
      .subscribe((searchText) => {
        this.employeeName = searchText;
        this.getReports();
      });
  }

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

  previousRange(): void {
    this.currentStartDate = subWeeks(this.currentStartDate, 1);
    this.currentEndDate = subDays(endOfWeek(this.currentStartDate, { weekStartsOn: 1 }), 2);
    this.currentRangeLabel();
    this.getReports();
  }

  nextRange(): void {
    let today = new Date();
    if (this.currentEndDate < today) {
      this.currentStartDate = addWeeks(this.currentStartDate, 1);
      this.currentEndDate = subDays(endOfWeek(this.currentStartDate, { weekStartsOn: 1 }), 2);
      this.currentRangeLabel();
      this.getReports();
    }
  }

  getProjectsOptions() {
    if (this.userRole === 'ADMIN' || this.userRole === 'MANAGER') {
      this.projectsService.getProjectsOptions().subscribe({
        next: (data) => this.projectsOptions.set(data),
        error: (err) => console.log(err),
      })
    } else {
      this.projectsService.getProjectsOptionsById(this.userId).subscribe({
        next: (data) => this.projectsOptions.set(data),
        error: (err) => console.log(err),
      })
    }
  }

  // get clientsOptions from service
  getClientsOptions() {
    this.clientsService.getClientsOptions().subscribe({
      next: (data) => this.clientsOptions.set(data),
      error: (err) => console.log(err),
    });
  }

  chart(): void {
    this.options = {
      cutout: '60%',
      plugins: {
        legend: {
          labels: {
            color: this.textColor
          }
        },
        datalabels: {
          formatter: (value: number, context: { chart: { data: { datasets: { data: any; }[]; }; }; }) => {
            let sum = 0;
            const dataArr = context.chart.data.datasets[0].data;
            dataArr.forEach((data: number) => {
              sum += data;
            });
            const percentage = ((value / sum) * 100).toFixed(0) + '%';
            return percentage;
          },
          color: '#fff',
          font: {
            weight: 'normal',
            size: 16
          }
        }
      }
    };
  }

  getStatistics() {
    this.loading = true;
    this.reportsService.getStatistics().subscribe(
      {
        next: data => {
          this.statistics = data;
        },
        error: err => {
          console.error('Error fetching projects:', err);
        },
        complete: () => {
          this.loading = false;
        }
      }
    )
  }

  getReports() {
    this.loading = true;
    this.preloaderService.show();
    const startDate = format(this.currentStartDate, 'yyyy-MM-dd');
    const endDate = format(this.currentEndDate, 'yyyy-MM-dd');
    const userId = (this.userRole === 'ADMIN' || this.userRole === 'MANAGER') ? '' : this.userId;

    this.reportsService.getReports(userId, this.employeeName, this.selectedClient, this.selectedProject, startDate, endDate).subscribe(
      {
        next: data => {
          this.loading = false;
          this.reports = data;
          this.totalHours = this.reports.totalHours;
          this.totalTasks = this.reports.totalTasks;
          this.updateCharts();
          this.updateHoursInfo();
          this.updateTasksInfo();
          this.preloaderService.hide();
        },
        error: err => {
          this.loading = false;
          this.toastService.showError('Erreur', 'Erreur lors de la récupération des rapports');
          this.preloaderService.hide
        },
        complete: () => {
          this.loading = false;
          this.preloaderService.hide();
        }
      }
    )
  }

  updateCharts(): void {
    this.updateHoursChart();
    this.updateTasksChart();
    this.chart();
  }

  updateHoursChart(): void {
    this.hoursDataSet.data = this.hoursValue === 'PROJECTS'
      ? this.reports.projectHours.map((projectHour) => {
        const [hours, minutes] = projectHour.totalTime.split(':');
        return parseInt(hours, 10);
      })
      : this.reports.clientHours.map((clientHour) => {
        const [hours, minutes] = clientHour.totalTime.split(':');
        return parseInt(hours, 10);
      });

    this.hoursDataSet.backgroundColor = this.hoursDataSet.data.map((_: any, index: number) => {
      const baseColor = backgroundColors[index % backgroundColors.length];
      return this.documentStyle.getPropertyValue(baseColor);
    });

    this.hoursDataSet.hoverBackgroundColor = this.hoursDataSet.backgroundColor.map((baseColor: string) => {
      const baseColorKey = Object.keys(hoverColors).find(key => {
        return this.documentStyle.getPropertyValue(key) === baseColor;
      });
      const hoverColor = baseColorKey ? hoverColors[baseColorKey] : baseColor;
      return this.documentStyle.getPropertyValue(hoverColor);
    });

    this.hoursData = { datasets: [this.hoursDataSet] };
  }

  updateTasksChart(): void {
    this.tasksDataSet.data = this.tasksValue === 'PROJECTS'
      ? this.reports.projectTasks.map((projectTask) => projectTask.totalTasks)
      : this.reports.clientTasks.map((clientTask) => clientTask.totalTasks);

    this.tasksDataSet.backgroundColor = this.tasksDataSet.data.map((_: any, index: number) => {
      const baseColor = backgroundColors[index % backgroundColors.length];
      return this.documentStyle.getPropertyValue(baseColor);
    });

    this.tasksDataSet.hoverBackgroundColor = this.tasksDataSet.backgroundColor.map((baseColor: string) => {
      const baseColorKey = Object.keys(hoverColors).find(key => {
        return this.documentStyle.getPropertyValue(key) === baseColor;
      });
      const hoverColor = baseColorKey ? hoverColors[baseColorKey] : baseColor;
      return this.documentStyle.getPropertyValue(hoverColor);
    });

    this.tasksData = { datasets: [this.tasksDataSet] };
  }

  onHoursValueChange(event: any) {
    this.hoursValue = event.value;
    this.updateHoursChart();
    this.updateHoursInfo();
  }

  onTasksValueChange(event: any) {
    this.tasksValue = event.value;
    this.updateTasksChart();
    this.updateTasksInfo();
  }

  updateHoursInfo(): void {
    if (this.hoursValue === 'PROJECTS') {
      this.hoursInfo = this.reports.projectHours.map((projectHour, index) => {
        let color = this.documentStyle.getPropertyValue(backgroundColors[index % backgroundColors.length]);
        return {
          title: projectHour.projectName,
          totalHours: projectHour.totalHours,
          totalTime: projectHour.totalTime,
          color,
        };
      });
    } else {
      this.hoursInfo = this.reports.clientHours.map((clientHour, index) => {
        let color = this.documentStyle.getPropertyValue(backgroundColors[index % backgroundColors.length]);
        return {
          title: clientHour.clientName,
          totalHours: clientHour.totalHours,
          totalTime: clientHour.totalTime,
          color,
        }
      });
    }
  }
  updateTasksInfo(): void {
    if (this.tasksValue === 'PROJECTS') {
      this.tasksInfo = this.reports.projectTasks.map((projectTask, index) => {
        let color = this.documentStyle.getPropertyValue(backgroundColors[index % backgroundColors.length]);
        return {
          title: projectTask.projectName,
          totalTasks: projectTask.totalTasks,
          color: color,
        }
      });
    } else {
      this.tasksInfo = this.reports.clientTasks.map((clientTask, index) => {
        let color = this.documentStyle.getPropertyValue(backgroundColors[index % backgroundColors.length]);
        return {
          title: clientTask.clientName,
          totalTasks: clientTask.totalTasks,
          color: color,
        }
      });
    }
  }

  onProjectChange(event: any) {
    this.selectedProject = event.value;
    this.getReports();
  }

  onClientChange(event: any) {
    this.selectedClient = event.value;
    this.getReports();
  }

  searchEmploye(event: any): void {
    const searchValue = event.target.value;
    this.searchSubject.next(searchValue);  // Emit search value
  }

}
