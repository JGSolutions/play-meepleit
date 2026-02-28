import { Routes } from '@angular/router';
import { AuthGuard, redirectUnauthorizedTo } from '@angular/fire/auth-guard';
import { BoardGameService } from './shared/services/board-game.service';
import { importProvidersFrom } from '@angular/core';
import { NgxsModule } from '@ngxs/store';
import { SessionPlayState } from './log-play/data-access/session-play/session-play.state';
import { LogExpansionPage } from './log-play/features/log-expansion/log-expansion.page';
import { LogFactionPage } from './log-play/features/log-faction/log-faction.page';
import { LogScenarioPage } from './log-play/features/log-scenario/log-scenario.page';
import { LogScorePage } from './log-play/features/log-summary/log-score.page';
import { SessionPlaysService } from './shared/services/session-plays.service';
import { VariantService } from './shared/services/variant.service';
import { ListPlaysState } from './plays/data-access/list-plays/list-plays.state';
import { LogGamePage } from './log-play/features/log-game/log-game.page';
import { ProfileResolver } from './profile/resolvers/profile.resolver';
import { ProfileState } from './profile/data-access/profile/profile.state';
import { LogNotesPage } from './log-play/features/log-notes/log-notes.page';
import { GameProfileState } from './plays/data-access/game-profile/game-profile.state';
import { AIFeedbackService } from './shared/services/ai-feedback.service';
import { GameProfileResolver } from './profile/resolvers/game-profile.resolver';

const redirectUnauthorizedToLogin = () => redirectUnauthorizedTo(['/login']);

export const routes: Routes = [
    {
        path: 'login',
        loadComponent: () => import('./login/features/login.page').then(mod => mod.LoginPage)
    },
    {
        path: 'profile/:id',
        loadComponent: () => import('./profile/features/profile-page/profile.page').then(mod => mod.ProfilePage),
        providers: [
            importProvidersFrom(NgxsModule.forFeature([ProfileState]))
        ],
        resolve: {
            profile: ProfileResolver
        }
    },
    {
        path: 'plays',
        loadComponent: () => import('./plays/features/list-plays-page/list-plays.page').then(mod => mod.ListPlaysPage),
        canActivate: [AuthGuard],
        data: { authGuardPipe: redirectUnauthorizedToLogin },
        providers: [
            importProvidersFrom(NgxsModule.forFeature([ListPlaysState, SessionPlayState]))
        ],
    },
    {
        path: 'view-play/:id/:gameId',
        loadComponent: () => import('./plays/features/view-play/view-play.page').then(mod => mod.ViewPlayPage),
        canActivate: [AuthGuard],
        data: { authGuardPipe: redirectUnauthorizedToLogin },
        providers: [
            BoardGameService,
            SessionPlaysService,
            VariantService,
            importProvidersFrom(NgxsModule.forFeature([SessionPlayState]))
        ],
    },
    {
        path: 'game-profile/:gameId/:userId',
        loadComponent: () => import('./plays/features/game-profile/game-profile.page').then(mod => mod.GameProfilePage),
        providers: [
            SessionPlaysService,
            AIFeedbackService,
            importProvidersFrom(NgxsModule.forFeature([GameProfileState]))
        ],
        resolve: {
            profile: GameProfileResolver
        }
    },
    // {
    //     path: 'game-profile/:gameId',
    //     loadComponent: () => import('./plays/features/game-profile/game-profile.page').then(mod => mod.GameProfilePage),
    //     canActivate: [AuthGuard],
    //     data: { authGuardPipe: redirectUnauthorizedToLogin },
    //     providers: [
    //         SessionPlaysService,
    //         AIFeedbackService,
    //         importProvidersFrom(NgxsModule.forFeature([GameProfileState]))
    //     ],
    //     resolve: {
    //         profile: GameProfileResolver
    //     }
    // },
    {
        path: 'log-play',
        loadComponent: () => import('./log-play/features/log-play-shell/log-play-shell.page').then(mod => mod.LogPlayShellPage),
        canActivate: [AuthGuard],
        data: { authGuardPipe: redirectUnauthorizedToLogin },
        providers: [
            BoardGameService,
            SessionPlaysService,
            VariantService,
            importProvidersFrom(NgxsModule.forFeature([SessionPlayState]))
        ],
        children: [
            { path: 'search', component: LogGamePage },
            { path: 'expansion', component: LogExpansionPage },
            { path: 'summary', component: LogScorePage },
            { path: 'notes', component: LogNotesPage },
            { path: 'faction', component: LogFactionPage },
            { path: 'scenario', component: LogScenarioPage },
            { path: '', redirectTo: 'search', pathMatch: 'full' },
        ],
    },
    {
        path: 'factions/:id/:gameId',
        loadComponent: () => import('./plays/features/factions/factions.page').then(mod => mod.FactionsPage),
        canActivate: [AuthGuard],
        data: { authGuardPipe: redirectUnauthorizedToLogin },
        providers: [
            BoardGameService,
            VariantService,
            SessionPlaysService,
            importProvidersFrom(NgxsModule.forFeature([SessionPlayState]))
        ],
    },
    { path: '', redirectTo: 'plays', pathMatch: 'full' },
];
