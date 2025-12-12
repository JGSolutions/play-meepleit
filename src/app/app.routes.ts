import { Routes } from '@angular/router';
import { AuthGuard, redirectUnauthorizedTo } from '@angular/fire/auth-guard';
import { SearchBoardGamesService } from './shared/services/search-board-game.service';
import { PlaySearchPage } from './log-play/features/play-search/play-search.page';
import { importProvidersFrom } from '@angular/core';
import { NgxsModule } from '@ngxs/store';
import { AddPlayState } from './log-play/data-access/add-play/add-play.state';
import { PlayExpansionsPage } from './log-play/features/play-expanions/play-expansions.page';

const redirectUnauthorizedToLogin = () => redirectUnauthorizedTo(['/login']);

export const routes: Routes = [
    {
        path: 'login',
        loadComponent: () => import('./login/features/login.page').then(mod => mod.LoginPage)
    },
    {
        path: 'plays',
        loadComponent: () => import('./lists/features/list-plays-page/list-plays.page').then(mod => mod.ListPlaysPage),
        canActivate: [AuthGuard],
        data: { authGuardPipe: redirectUnauthorizedToLogin },
    },
    {
        path: 'log-play',
        loadComponent: () => import('./log-play/features/play-list-shell/plays-list-shell.page').then(mod => mod.PlaysListShellPage),
        canActivate: [AuthGuard],
        data: { authGuardPipe: redirectUnauthorizedToLogin },
        providers: [
            SearchBoardGamesService,
            importProvidersFrom(NgxsModule.forFeature([AddPlayState]))
        ],
        children: [
            { path: 'search', component: PlaySearchPage },
            { path: 'expansion', component: PlayExpansionsPage },
            { path: '', redirectTo: 'list', pathMatch: 'full' },
        ],
    },
    // {
    //     path: 'play-log/add',
    //     component: AddPlayLogComponent,
    //     children: [
    //         { path: '', redirectTo: 'search', pathMatch: 'full' },
    //         { path: 'search', component: GameSearchStepComponent },
    //         { path: 'expansion', component: ExpansionSelectStepComponent },
    //         { path: 'faction', component: FactionSelectStepComponent },
    //         { path: 'details', component: PlayDetailsStepComponent }
    //     ]
    // },
    { path: '', redirectTo: 'plays', pathMatch: 'full' },
];
