import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { Router } from '@angular/router';
import { TokenService } from '../services/token.service';

export const RoleGuard: CanActivateFn = (route, state) => {
  // Inject Services
  const tokenService = inject(TokenService);
  const router = inject(Router);

  // const userRole = tokenService.getRoles(); // Get All Roles from LocalStorage
  // const allowedRoles = route.data['allowedRoles'] as Array<string>; // Get Allowed Roles from Route ['ADMIN', 'DEVELOPER']
  // const isAuthorized = allowedRoles.includes(userRole); // Check if user has any of the allowed roles
  // for testing

  const userRole = 'DEVELOPER'; // Get All Roles from LocalStorage
  const allowedRoles = route.data['allowedRoles'] as Array<string>; // Get Allowed Roles from Route ['ADMIN', 'DEVELOPER']
  const isAuthorized = allowedRoles.includes(userRole); // Check if user has any of the allowed roles

  if (!isAuthorized) {
    router.navigate(['/401']);
  }

  return isAuthorized;
};
