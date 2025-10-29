import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

export interface Statistic {
  totalClients: number
  totalProjects: number
  totalUsers: number
  totalHours: number
}

export interface Report {
  clientTasks: ClientTask[]
  clientHours: ClientHour[]
  projectHours: ProjectHour[]
  projectTasks: ProjectTask[]
  totalTasks: number
  totalHours: number
}

export interface ClientTask {
  clientName: string
  totalTasks: number
}

export interface ClientHour {
  clientName: string
  totalHours: number
  totalTime: string
}

export interface ProjectHour {
  projectName: string
  totalHours: number
  totalTime: string
}

export interface ProjectTask {
  projectName: string
  totalTasks: number
}
export interface HoursInfo {
  title: string
  totalTime: string
  totalHours: number
  color: string
};
export interface TasksInfo {
  title: string
  totalTasks: number
  color: string
};

@Injectable({
  providedIn: 'root'
})


export class ReportsService {
  private apiUrl = environment.baseUrl;


  constructor(private http: HttpClient) { }


  getStatistics(): Observable<Statistic> {
    return this.http.get<Statistic>(`${this.apiUrl}/api/reports/statistics`);
  }


  getReports(userId?: string, employeeName?: string, clientId?: string, projectId?: string, startDate?: string, endDate?: string): Observable<Report> {

    let params = new HttpParams()
    if (userId) params = params.set('userId', userId);
    if (employeeName) params = params.set('employeeName', employeeName);
    if (clientId) params = params.set('clientId', clientId);
    if (projectId) params = params.set('projectId', projectId);
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);

    return this.http.get<Report>(`${this.apiUrl}/api/reports`, { params });
  }


}
