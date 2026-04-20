import { Routes } from '@angular/router';
import { AuthGuard, redirectUnauthorizedTo } from '@angular/fire/auth-guard';
import { BoardGameService } from './shared/services/board-game.service';
import { importProvidersFrom } from '@angular/core';
import { NgxsModule } from '@ngxs/store';
import { SessionPlayState } from './log-play/data-access/session-play/session-play.state';
import { LogExpansionPage } from './log-play/features/log-expansion/log-expansion.page';
import { LogScorePage } from './log-play/features/log-score/log-score.page';
import { SessionPlaysService } from './shared/services/session-plays.service';
import { VariantService } from './shared/services/variant.service';
import { ListPlaysState } from './plays/data-access/list-plays/list-plays.state';
import { LogGamePage } from './log-play/features/log-game/log-game.page';
import { ProfileResolver } from './profile/resolvers/profile.resolver';
import { ProfileState } from './profile/data-access/profile/profile.state';
import { GameProfileState } from './plays/data-access/game-profile/game-profile.state';
import { AIFeedbackService } from './shared/services/ai-feedback.service';
import { GameProfileResolver } from './profile/resolvers/game-profile.resolver';
import { PlayersState } from './players/data-access/players/players.state';
import { NotesState } from './notes/data-access/notes.state';
import { ImportPlaysState } from './bgg-plays/data-access/import-plays/import-plays.state';
import { ImportPlaysService } from './bgg-plays/data-access/import-plays/import-plays.service';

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
        path: 'bgg-plays',
        loadComponent: () => import('./bgg-plays/features/bgg-plays.page').then(mod => mod.BggPlaysPage),
        canActivate: [AuthGuard],
        providers: [
            ImportPlaysService,
            importProvidersFrom(NgxsModule.forFeature([ImportPlaysState]))
        ],
        data: { authGuardPipe: redirectUnauthorizedToLogin },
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
        path: 'players',
        loadComponent: () => import('./players/features/players-list/players-list.page').then(mod => mod.PlayersListPage),
        canActivate: [AuthGuard],
        data: { authGuardPipe: redirectUnauthorizedToLogin },
        providers: [
            importProvidersFrom(NgxsModule.forFeature([PlayersState, SessionPlayState])),
        ],
    },
    {
        path: 'game-profile/:gameId/:userId',
        loadComponent: () => import('./plays/features/game-profile/game-profile.page').then(mod => mod.GameProfilePage),
        providers: [
            SessionPlaysService,
            AIFeedbackService,
            importProvidersFrom(NgxsModule.forFeature([GameProfileState, SessionPlayState]))
        ],
        resolve: {
            profile: GameProfileResolver
        }
    },
    {
        path: 'pdf-upload',
        loadComponent: () => import('./pdf-upload/features/pdf-upload.page').then(mod => mod.PdfUploadPage),
        canActivate: [AuthGuard],
        data: { authGuardPipe: redirectUnauthorizedToLogin },
        providers: [
            BoardGameService,
        ],
    },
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
            { path: '', redirectTo: 'search', pathMatch: 'full' },
        ],
    },
    {
        path: 'notes/:id',
        loadComponent: () => import('./notes/features/notes.page').then(mod => mod.NotesPage),
        canActivate: [AuthGuard],
        data: { authGuardPipe: redirectUnauthorizedToLogin },
        providers: [
            importProvidersFrom(NgxsModule.forFeature([NotesState]))
        ],
    },
    {
        path: 'variants/:id/:gameId',
        loadComponent: () => import('./plays/features/variants/variants.page').then(mod => mod.VariantsPage),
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
