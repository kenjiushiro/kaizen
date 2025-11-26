import { Injectable } from '@angular/core';
import environment from '../../environments/environment';

declare var google: any;


@Injectable({
  providedIn: 'root'
})
export class LoginService {
  constructor() { }

  login() {
    console.log(google.accounts.oauth2);
    google.accounts.oauth2.initTokenClient({
      client_id: environment.auth.clientId,
      scope: environment.auth.scopes.join(' '),
      callback: (response: any) => {
        localStorage.setItem("accessToken", response.access_token)
      }
    }).requestAccessToken();
  }

  getToken() {
    return localStorage.getItem("accessToken")
  }
}
