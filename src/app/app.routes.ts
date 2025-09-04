import { Routes } from '@angular/router';
import { AuthGuard, redirectUnauthorizedTo } from '@angular/fire/auth-guard';
// import { NgxsModule } from '@ngxs/store';
import { PlaysListPage } from './plays/features/plays-list/plays-list.page';
// import { PlayAddPage } from './plays/features/play-add/play-add.page';
import { SearchBoardGamesService } from './shared/services/search-board-game.service';
import { PlaySearchPage } from './plays/features/play-search/play-search.page';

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
          { path: 'search', component: PlaySearchPage },
          { path: '', redirectTo: 'list', pathMatch: 'full' },
      ],
    },
    { path: '', redirectTo: 'plays', pathMatch: 'full' },
];
