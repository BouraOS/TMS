import { Injectable } from '@angular/core';
import { RoleEnum, StatusEnum, TypeProjectEnum } from '../constants/constants';

@Injectable({
  providedIn: 'root',
})
export class HelpersService {
  constructor() {}

  mapStatus(status: string) {
    switch (status) {
      case StatusEnum.ENABLED: {
        return 'active';
      }
      case StatusEnum.DISABLED: {
        return 'inactive';
      }
      default: {
        return null;
      }
    }
  }
  mapTypeProject(type: string) {
    switch (type) {
      case TypeProjectEnum.INTERN_PROJECT: {
        return 'projet interne';
      }
      case TypeProjectEnum.EXTERNAL_PROJECT: {
        return 'projet externe';
      }
      default: {
        return null;
      }
    }
  }

  mapRole(role: string) {
    switch (role) {
      case RoleEnum.ADMIN: {
        return 'Admin';
      }
      case RoleEnum.MANAGER: {
        return 'Manager';
      }
      case RoleEnum.DEVELOPER: {
        return 'Développeur';
      }
      default: {
        return null;
      }
    }
  }
}
