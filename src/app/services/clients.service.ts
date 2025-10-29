import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { StatusEnumType } from '../constants/constants';



export interface Client {
  clientId?: number
  name: string
  responsable: string
  numMarche: number
  numContrat: number
  titre: string
  email: string
  phone: string
  address: string
  status: StatusEnumType
}
export interface ClientOption {
  clientId: number
  name: string
}

export interface clientsApiResponse {
  content: Client[];
  totalElements: number
  totalPages: number
}
@Injectable({
  providedIn: 'root'
})

export class ClientsService {

  private apiUrl = environment.baseUrl;

  constructor(private http: HttpClient) { }

  // get all Clients:
  getClients(page: number = 0, size: number = 10, search?: string, status?: string): Observable<clientsApiResponse> {
    let params = new HttpParams()
    .set('page', page.toString())
    .set('size', size.toString());

    if (search) params = params.set('search', search);
    if (status) params = params.set('statut', status);

    return this.http.get<clientsApiResponse>(`${this.apiUrl}/api/client/getAllClients`, { params });
  }

  // get Clients Options:
    getClientsOptions(): Observable<ClientOption[]> {
    return this.http.get<ClientOption[]>(`${this.apiUrl}/api/client/getClients`);
  }
  // get a single Client by id
  getClientById(clientId: number): Observable<Client> {
    return this.http.get<Client>(`${this.apiUrl}/api/client/getClient/${clientId}`);
  }
  // get Clients With Projects
  getClientsWithProjects(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/client/getClientsWithProjects`);
  }
  // addClient
  saveClient(client: Client): Observable<Client> {
    return this.http.post<Client>(`${this.apiUrl}/api/client/saveClient`, client);
  }

  // deleteClient
  deleteClient(client: Client){
    return this.http.delete(`${this.apiUrl}/api/client/deleteClient/${client.clientId}`);
  }
  
  // updateClient
  updateClient(clientId: number, client: Client): Observable<Client> {
    return this.http.put<Client>(`${this.apiUrl}/api/client/updateClient/${clientId}`, client);
  }

  exportClients(search?: string, status?: string) {
    let params = new HttpParams();

    if (search) params = params.set('search', search);
    if (status) params = params.set('statut', status);
    return this.http.get(`${this.apiUrl}/api/client/export-clients`, {
      params,
      responseType: 'blob'
    });
  }
}
