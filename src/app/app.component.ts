import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LoginService } from './services/login.service';
import { CommonModule } from '@angular/common';
import { JournalComponent } from './components/journal/journal.component';
import { LoginComponent } from './components/login/login.component';
import { GapiService } from './services/gapi.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, JournalComponent, LoginComponent],
  providers: [GapiService],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  title = 'kaizen';
  gapiService = inject(GapiService);
  loginService = inject(LoginService);

  async ngOnInit() {
    const token = this.loginService.getToken()
    console.log('app oninit')
    if (token) {
      await this.gapiService.init(token)
    }
  }

}
