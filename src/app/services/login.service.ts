import { Injectable } from '@angular/core';
import environment from '../../environments/environment';

declare var google: any;
declare var gapi: any;

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  constructor() { }


  login() {
    const tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: environment.auth.clientId,
      scope: environment.auth.scopes.join(' '),
      grant_type: 'refresh_token',
      callback: (response: any) => {
        localStorage.setItem("accessToken", response.access_token)
        const expiresAt = Date.now() + (response.expires_in * 1000);
        localStorage.setItem("expiresAt", expiresAt.toString());
        gapi.client.setToken(response.accessToken);
      }
    });
    tokenClient.requestAccessToken()
  }

  private isExpired(): boolean {
    const expiresAt = localStorage.getItem('expiresAt');
    return !!expiresAt && parseInt(expiresAt) < Date.now();
  }

  isLoggedIn() {
    return this.getToken() && !this.isExpired()
  }

  getToken() {
    return localStorage.getItem("accessToken")
  }
}
