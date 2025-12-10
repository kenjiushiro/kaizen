import { Routes } from '@angular/router';
import { LoginComponent } from './journal/components/login/login.component';
import { TodayComponent } from './journal/components/today/today.component';
import { JournalComponent } from './journal/components/journal/journal.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: LoginComponent,
    title: 'Kaizen - Bullet Journal',
  },
  {
    path: 'today',
    component: TodayComponent,
    title: 'Kaizen - Bullet Journal',
    canActivate: [authGuard]
  },
  {
    path: 'month/:year/:month',
    component: JournalComponent,
    title: 'Kaizen - Bullet Journal',
    canActivate: [authGuard]
  },
  {
    path: 'month',
    component: JournalComponent,
    title: 'Kaizen - Bullet Journal',
    canActivate: [authGuard]
  },
  {
    path: '**',
    component: LoginComponent
  }
];
