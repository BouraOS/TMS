import { Injectable } from '@angular/core';
import { jwtDecode } from "jwt-decode";

interface DecodedToken {
  exp: number;
  realm_access: {
    roles: string[];
  };
  // Add other properties if needed
}
@Injectable({
  providedIn: 'root'
})
export class TokenService {

  private readonly tokenKey = 'access_token';
  private readonly refreshTokenKey = 'refresh_token';

  constructor() { }

  setTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem(this.tokenKey, accessToken);
    localStorage.setItem(this.refreshTokenKey, refreshToken);
  }
  getToken(): string | null {
    const token = localStorage.getItem(this.tokenKey);
    if (token && !this.isTokenExpired(token)) {
      return token;
    }
    return null;
  }
  isTokenExpired(token: string): boolean {
    try {
      const decoded: any = jwtDecode(token);
      const expiry = decoded.exp;
      return expiry * 1000 < Date.now(); // Convert to milliseconds and compare
    } catch (error) {
      console.error('Invalid token:', error);
      return true;
    }
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.refreshTokenKey);
  }

  removeToken(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.refreshTokenKey);
  }

  getRoles(): string {
    const accessToken = this.getToken();
    if (!accessToken) {
      return '';
    }

    try {
      const decodedToken: DecodedToken = jwtDecode(accessToken);
      const allowedRoles = ['ADMIN', 'MANAGER', 'DEVELOPER'];

      const userRole = decodedToken.realm_access.roles.find(role =>
        allowedRoles.includes(role)
      );

      return userRole || '';
    } catch {
      return '';
    }
  }
}
