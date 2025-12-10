import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LoginService } from '../../../google/services/login.service';

@Component({
  selector: 'app-login',
  imports: [],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit {
  private readonly loginService = inject(LoginService)
  private readonly router = inject(Router)

  ngOnInit(): void {
    if (this.loginService.isLoggedIn()) {
      this.router.navigate(['/month']);
    }
  }

  login() {
    this.loginService.login();
  }
}
