import { Routes } from '@angular/router';
import { AuthGuard, redirectUnauthorizedTo } from '@angular/fire/auth-guard';
import { NgxsModule } from '@ngxs/store';

const redirectUnauthorizedToLogin = () => redirectUnauthorizedTo(['/login']);

export const routes: Routes = [
    {
      path: 'login',
      loadComponent: () => import('./login/features/login.page').then(mod => mod.LoginPage),
      // data: { animation: 'LoginPage' }
    },
    {
      path: 'plays',
      loadComponent: () => import('./plays/features/plays-list/plays-list.page').then(mod => mod.PlaysListPage),
      canActivate: [AuthGuard],
      data: { authGuardPipe: redirectUnauthorizedToLogin },
      providers: [
        // importProvidersFrom(NgxsModule.forFeature([HomeState]))
      ],
    },
    { path: '', redirectTo: 'plays', pathMatch: 'full' },
];
