import { Routes } from '@angular/router';
import { AuthGuard, redirectUnauthorizedTo } from '@angular/fire/auth-guard';
// import { NgxsModule } from '@ngxs/store';
import { PlaysListPage } from './plays/features/plays-list/plays-list.page';
import { PlayAddPage } from './plays/features/play-add/play-add.page';
import { SearchBoardGamesService } from './shared/services/search-board-game.service';

const redirectUnauthorizedToLogin = () => redirectUnauthorizedTo(['/login']);

export const routes: Routes = [
    {
      path: 'login',
      loadComponent: () => import('./login/features/login.page').then(mod => mod.LoginPage)
    },
    {
      path: 'plays',
      loadComponent: () => import('./plays/features/play-list-shell/plays-list-shell.page').then(mod => mod.PlaysListShellPage),
      canActivate: [AuthGuard],
      data: { authGuardPipe: redirectUnauthorizedToLogin },
      providers: [SearchBoardGamesService],
      children: [
          { path: 'list', component: PlaysListPage },
          { path: 'add', component: PlayAddPage },
          { path: '', redirectTo: 'list', pathMatch: 'full' },
      ],
    },
    { path: '', redirectTo: 'plays', pathMatch: 'full' },
];
