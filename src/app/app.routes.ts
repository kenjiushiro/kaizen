import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { TodayComponent } from './components/today/today.component';
import { JournalComponent } from './components/journal/journal.component';

export const routes: Routes = [
  { path: '', component: LoginComponent, title: 'Kaizen - Bullet Journal' },
  { path: 'today', component: TodayComponent, title: 'Kaizen - Bullet Journal' },
  { path: 'month/:year/:month', component: JournalComponent, title: 'Kaizen - Bullet Journal' },
  { path: 'month', component: JournalComponent, title: 'Kaizen - Bullet Journal' },
  { path: '**', component: LoginComponent }
];
