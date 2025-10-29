
import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { BehaviorSubject, catchError, Observable, tap, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { TokenService } from './token.service';

interface AuthResponse {
  access_token: string;
  refresh_token: string;
  userId: string;
  firstName: string;
  lastName: string;
}

@Injectable({
  providedIn: 'root'
})

export class AuthService {

  tokenService = inject(TokenService);

  private apiUrl = environment.baseUrl;
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {
    // Check initial authentication status
    const token = this.tokenService.getToken();
    if (token) {
      this.isAuthenticatedSubject.next(true);
    }
  }

  login(email: string, password: string): Observable<AuthResponse> {

    const headers = new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded');
    const body = new HttpParams()
      .set('email', email)
      .set('password', password);

    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, body, { headers }).pipe(
      tap(response => {
        if (response.access_token) {
          this.tokenService.setTokens(response.access_token, response.refresh_token);
          localStorage.setItem('userName', response.firstName + ' ' + response.lastName);
          localStorage.setItem('userId', response.userId);
          this.isAuthenticatedSubject.next(true);
        }
      }),
      catchError(this.handleError)
    );
  }

  logout(): void {
    this.tokenService.removeToken();
    this.isAuthenticatedSubject.next(false);
    this.router.navigate(['/login']);
  }

  refreshToken(): Observable<any> {
    const refreshToken = this.tokenService.getRefreshToken();
    if (!refreshToken) {
      // this.logout();
      return throwError(() => new Error('No refresh token available'));
    }
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    const params = new HttpParams().set('refresh_token', refreshToken);

    return this.http.post<AuthResponse>(`${this.apiUrl}/refresh-token`, params, { headers }).pipe(
      tap((response) => {
        if (response.access_token) {
          this.tokenService.setTokens(response.access_token, response.refresh_token);
        }
      }),
      catchError((error) => {
        this.logout();
        return throwError(() => error);
      })
    );
  }
  getUserId(): string {
    return localStorage.getItem('userId') || '';
  }
  getUserName(): string {
    return localStorage.getItem('userName') || '';
  }
  
  handleError(error: HttpErrorResponse): Observable<never> {
    console.error('An error occurred:', error);
    return throwError(() => error);
  }

  forgetPassword(email: string): Observable<any> {
    const headers = new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded');
    const body = new HttpParams()
      .set('email', email);

    return this.http.post(`${this.apiUrl}/auth/forgot-password`, body, { headers });
  }

  resetPassword(token: string, password: string): Observable<any> {
    const headers = new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded');
    const body = new HttpParams()
      .set('password', password)
      .set('token', token);

    return this.http.post(`${this.apiUrl}/auth/reset-password`, body, { headers });
  }

  isLoggedIn(): boolean {
    return !!this.tokenService.getToken();
  }
}
