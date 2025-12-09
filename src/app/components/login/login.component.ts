import { Component, inject, OnInit } from '@angular/core';
import { LoginService } from '../../google/services/login.service';
import { Router } from '@angular/router';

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
