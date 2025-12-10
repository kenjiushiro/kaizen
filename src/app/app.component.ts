import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LoginService } from './google/services/login.service';
import { CommonModule } from '@angular/common';
import { GapiService } from './google/services/gapi.service';
import { TabsComponent } from './journal/components/tabs/tabs.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, TabsComponent],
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
    if (token) {
      await this.gapiService.init(token)
    }
  }

}
