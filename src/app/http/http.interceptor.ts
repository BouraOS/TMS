import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError, BehaviorSubject, filter, take } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
import { TokenService } from '../services/token.service';


export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  // Inject Services
  const tokenService = inject(TokenService);
  const authService = inject(AuthService);
  const router = inject(Router);

  // Create a subject to manage the refresh token process
  const refreshTokenSubject = new BehaviorSubject<string | null>(null);
  let isRefreshing = false;
  // Get the access token
  const token = tokenService.getToken();
  // Clone the request and set the authorization header
  const clonedRequest = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`,
    },
  });

  // Handle the response
  return next(clonedRequest).pipe(
    catchError((err: any) => {
      // Handle HTTP errors
      if (err instanceof HttpErrorResponse) {
        if (err.status === 401) {
          console.error('Unauthorized request:', err);

          // Check if we are already refreshing the token
          if (!isRefreshing) {
            isRefreshing = true; 
            refreshTokenSubject.next(null); // Reset the refresh token subject

            // Attempt to refresh the token
            return authService.refreshToken().pipe(
              switchMap((newTokens) => {
                // Token refreshed successfully
                isRefreshing = false;
                tokenService.setTokens(newTokens.access_token, newTokens.refresh_token); // Set the new access token
                refreshTokenSubject.next(newTokens.access_token);// Update the subject with the new token

                // Retry the original request with the new token
                return next(
                  req.clone({
                    setHeaders: {
                      Authorization: `Bearer ${newTokens.access_token}`,
                    },
                  })
                );
              }),
              catchError((refreshErr) => {
                // Refresh token failed
                isRefreshing = false;
                authService.logout(); // Log the user out
                router.navigate(['/login']);
                
                return throwError(() => refreshErr);// Re-throw the error
              })
            );
          } else {
            // If refreshing, queue the requests until the token is refreshed
            return refreshTokenSubject.pipe(
              filter((token) => token !== null),
              take(1),
              switchMap(token => {
                const newRequest = req.clone({
                  setHeaders: { Authorization: `Bearer ${token}` }
                });
                return next(newRequest);
              })
            );
          }
        } else if (err.status === 403) {
          console.error('Forbidden:', err);
        } else {
          // Handle other HTTP error codes
          console.error('HTTP error:', err);
        }
      } else {
        // Handle non-HTTP errors
        console.error('An error occurred:', err);
      }
      
      // Re-throw the error to propagate it further
      return throwError(() => err);
    })
  );
};
