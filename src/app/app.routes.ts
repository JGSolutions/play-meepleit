import { Routes } from '@angular/router';
import { AuthGuard, redirectUnauthorizedTo } from '@angular/fire/auth-guard';
import { BoardGameService } from './shared/services/board-game.service';
import { PlaySearchPage } from './log-play/features/play-search/play-search.page';
import { importProvidersFrom } from '@angular/core';
import { NgxsModule } from '@ngxs/store';
import { LogPlayState } from './log-play/data-access/log-play/log-play.state';
import { LogExpansionPage } from './log-play/features/log-expansion/log-expansion.page';
import { LogSummaryPage } from './log-play/features/log-summary/log-summary.page';
import { LogFactionPage } from './log-play/features/log-faction/log-faction.page';
import { LogScenarioPage } from './log-play/features/log-scenario/log-scenario.page';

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
        loadComponent: () => import('./log-play/features/log-play-shell/log-play-shell.page').then(mod => mod.LogPlayShellPage),
        canActivate: [AuthGuard],
        data: { authGuardPipe: redirectUnauthorizedToLogin },
        providers: [
            BoardGameService,
            importProvidersFrom(NgxsModule.forFeature([LogPlayState]))
        ],
        children: [
            { path: 'search', component: PlaySearchPage },
            { path: 'expansion', component: LogExpansionPage },
            { path: 'summary', component: LogSummaryPage },
            { path: 'faction', component: LogFactionPage },
            { path: 'scenario', component: LogScenarioPage },
            { path: '', redirectTo: 'search', pathMatch: 'full' },
        ],
    },
    { path: '', redirectTo: 'plays', pathMatch: 'full' },
];
