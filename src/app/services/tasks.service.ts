import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';


export interface Task {
  taskId: number
  taskName: string
  taskDescription: string
  user: User
}

export interface User {
  userId: number
  keycloakId: string
  firstName: string
  userName: string
  lastName: string
  password: any
  email: string
  phone: string
  roleType: string
  status: string
  project: any[]
  task: any[]
}

export interface TaskApiResponse {
  daysOfWeek: DaysOfWeek
  totalDailyHours:DaysOfWeek
  page: Page
}
export interface DaysOfWeek {
  lundi: string
  mardi: string
  mercredi: string
  jeudi: string
  vendredi: string
}

export interface Page {
  totalElements: number
  totalPages: number
  content: Content[]
  numberOfElements: number
}

export interface Content {
  taskId: number
  taskName: string
  taskDescription: string
  projectId: number
  projectName: string
  clientName?: string
  fullName: string
  timeline: Timeline[]
  totalHoursPerWeek: string
}
export interface Timeline {
  date: string
  hours: string
}

@Injectable({
  providedIn: 'root'
})
export class TasksService {

  private apiUrl = environment.baseUrl;

  constructor(private http: HttpClient) { }


  // getTasks();
  getAllTasks(page: number = 0, size: number = 10, search?: string, project?: string, client?: string , employeeName?: string,  startDate?: string, endDate?: string, userId?: string): Observable<TaskApiResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    
    if (search) params = params.set('search', search);
    if (project) params = params.set('projectId', project);
    if (client) params = params.set('clientId', client);
    if (employeeName) params = params.set('employeeName', employeeName);
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    if (endDate) params = params.set('endDate', endDate);
    if (userId) params = params.set('userId', userId);

    return this.http.get<TaskApiResponse>(`${this.apiUrl}/api/tasks/getAllTasks`, { params })
  }
// 

  // add task
  saveTask(task: Task): Observable<Task> {
    return this.http.post<Task>(`${this.apiUrl}/api/tasks/saveTask`, task);
  }
  // update task
  updateTask(taskId: number, task: Task): Observable<Task> {
    return this.http.put<Task>(`${this.apiUrl}/api/tasks/updateTask/${taskId}`, task);
  }

  // delete task
  deleteTask(taskId: Task) {
    return this.http.delete(`${this.apiUrl}/api/tasks/deleteTask/${taskId}`);
  }
  
  exportTasks(search?: string, project?: string, client?: string , employeeName?: string,  startDate?: string, endDate?: string, userId?: string): Observable<any> {
    let params = new HttpParams()
    if (search) params = params.set('search', search);
    if (project) params = params.set('projectId', project);
    if (client) params = params.set('clientId', client);
    if (employeeName) params = params.set('employeeName', employeeName);
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    if (endDate) params = params.set('endDate', endDate);
    if (userId) params = params.set('userId', userId);
    return this.http.get(`${this.apiUrl}/api/tasks/export-tasks`, { params, responseType: 'blob' });
  }


}


