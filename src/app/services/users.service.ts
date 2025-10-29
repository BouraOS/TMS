import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { map, Observable } from 'rxjs';


export interface User {
  firstName: string
  lastName: string
  email: string
  phone: string
  roleType: string
  statu: string
  projects: any
  tasks: any
}
export interface UserOption {
  userId : number
  fullName : string
}
export interface UsersApiResponse {
  content: User[];
  totalElements: number
  totalPages: number
}

@Injectable({
  providedIn: 'root'
})


export class UsersService {
  private apiUrl = environment.baseUrl;

  constructor(private http: HttpClient) { }

  // get All Users
  getAllUsers(page: number = 0, size: number = 10, search?: string, client?: string, project?: string, status?: string): Observable<UsersApiResponse> {
    let params = new HttpParams()
    .set('page', page.toString())
    .set('size', size.toString());

    if (search) params = params.set('search', search);
    if (client) params = params.set('clientId', client);
    if (project) params = params.set('projectId', project);
    if (status) params = params.set('statut', status);

    return this.http.get<UsersApiResponse>(`${this.apiUrl}/api/admin/getAllUsers`, { params });
  }


  // getUsersByIdAndName
  getUsersOptions(): Observable<UserOption[]> {
    return this.http.get<UserOption[]>(`${this.apiUrl}/api/admin/getUsers`);
  }
  // get users option specific to project:
  getUsersOptionsByProject(projectId: number): Observable<UserOption[]> {
    return this.http.get<UserOption[]>(`${this.apiUrl}/api/projects/getUsersProject/${projectId}`);
  }

  // addUser
  saveUser(user: User): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/api/admin/user`, user);
  }

  // deleteUser
  deleteUser(userId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/api/admin/user/${userId}`);
  }

  // updateUser
  updateUser(userId: number, user: User): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/api/admin/user/${userId}`, user);
  }
  // Assign User To Project
  assignUserToProject(userId: number, projects: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/api/admin/user/${userId}/assign-project`, projects);
  }

  exportUsers(search?: string, client?: string, project?: string, status?: string){
    let params = new HttpParams();

    if (search) params = params.set('search', search);
    if (client) params = params.set('clientId', client);
    if (project) params = params.set('projectId', project);
    if (status) params = params.set('statut', status);

    return this.http.get(`${this.apiUrl}/api/admin/export-users`, { 
      responseType: 'blob',
      params: params
    });
  }
}
