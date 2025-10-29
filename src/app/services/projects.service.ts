import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { map, Observable } from 'rxjs';

export interface Project {
  projectId: number;
  name: string;
  description: string;
  type: string;
  client: Client;
  totalHours: number;
}
export interface ProjectOption {
  projectId: number;
  name: string;
}

export interface Client {
  clientId: number;
  name: string;
  responsable: string;
  address: string;
  phone: string;
  email: string;
}

export interface ProjectApiResponse {
  content: Project[];
  totalElements: number;
  totalPages: number;
}
@Injectable({
  providedIn: 'root',
})
export class ProjectsService {
  private apiUrl = environment.baseUrl;

  constructor(private http: HttpClient) {}

  // get all Projects:
  getProjects(page: number = 0, size: number = 10, search?: string, clientName?: string, type?: string): Observable<ProjectApiResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (search) params = params.set('search', search);
    if (clientName) params = params.set('clientName', clientName);
    if (type)  params = params.set('type', type);

    return this.http.get<ProjectApiResponse>(`${this.apiUrl}/api/projects/getAllProjects`,{ params });
  }

  // getProjects Options:
  // TODO: get id user from local storage

  getProjectsOptions(): Observable<ProjectOption[]> {
    return this.http.get<ProjectOption[]>(`${this.apiUrl}/api/projects/getProjects`);
  }


  getProjectsOptionsById(userId: string): Observable<ProjectOption[]> {
    return this.http.get<ProjectOption[]>(`${this.apiUrl}/api/projects/getProjectsUser/${userId}`);
  }
  
  // get a single Project by id
  getProjectById(projectId: number): Observable<Project> {
    return this.http.get<Project>(`${this.apiUrl}/api/projects/getProject/${projectId}`);
  }

  // addProject
  saveProject(project: Project): Observable<Project> {
    return this.http.post<Project>(`${this.apiUrl}/api/projects/saveProject`, project);
  }
  
  // updateProject
  updateProject(projectId : number, project: Project): Observable<Project> {
    return this.http.put<Project>(`${this.apiUrl}/api/projects/updateProject/${projectId}`, project);
  }

  // deleteProject
  deleteProject(projectId: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/api/projects/deleteProject/${projectId}`);
  }
  
  exportProjects(search?: string, clientName?: string, type?: string) {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (clientName) params = params.set('clientName', clientName);
    if (type)  params = params.set('type', type);
    return this.http.get(`${this.apiUrl}/api/projects/export-projects`, { 
      responseType: 'blob',
      params: params
    });
  }
}
