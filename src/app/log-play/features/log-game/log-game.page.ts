import { Component, inject, OnDestroy, signal } from '@angular/core';
import { injectNavigationState } from '../../../shared/utils/navigation.utils';
import { NotesPageConfig } from '../log-notes/notes.types';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { SearchInput } from '../../../shared/ui/search-input/search-input';
import { MatIcon } from '@angular/material/icon';
import { SessionPlayState } from '../../data-access/session-play/session-play.state';
import { GameItem } from '../../../shared/ui/game-item/game-item';
import { FetchedRecentPlayedGames, RemoveSessionPlay, ResetSearchResults, SearchGame, StartDraftSessionPlay } from '../../data-access/session-play/session-play.actions';
import { UserState } from '../../../shared/data-access/user/user.state';
import { LoadingDialog } from '../../../shared/ui/loading-dialog/loading-dialog';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AsyncPipe, DatePipe } from '@angular/common';
import { MatChipsModule } from '@angular/material/chips';
import { FetchVariants } from '../../../shared/data-access/variants/variant.actions';
import { FetchExpansionsForGame } from '../../../shared/data-access/expansion/expansion.actions';
import { ExpansionState } from '../../../shared/data-access/expansion/expansion.state';

import {
    MatSnackBar
} from '@angular/material/snack-bar';
@Component({
    selector: 'app-log-game',
    templateUrl: './log-game.page.html',
    styleUrls: ['./log-game.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule,
        MatIcon,
        GameItem,
        SearchInput,
        DatePipe,
        MatChipsModule,
        AsyncPipe
    ],
})
export class LogGamePage implements OnDestroy {
    private _titleService = inject(Title);
    private _store = inject(Store);
    private _router = inject(Router);
    private _dialog = inject(MatDialog);
    private _snackBar = inject(MatSnackBar);

    private _navigationState: NotesPageConfig | null = null;
    private _returnUrl: string;

    readonly templateKeywords = signal(['Terraforming Mars']);

    protected $expansions = this._store.selectSignal(ExpansionState.selectors.expansionsByGameId);
    protected searchedGameResults = this._store.selectSignal(SessionPlayState.selectors.searchedGameResults);
    protected $recentPlays = this._store.selectSignal(SessionPlayState.selectors.recentPlays);
    protected $selectedGame = this._store.selectSignal(SessionPlayState.selectedGame);
    protected hasDraftSessionPlay$ = this._store.select(SessionPlayState.hasDraftSessionPlay);
    protected $selectedLogPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    protected dialogRef!: MatDialogRef<LoadingDialog, any>;

    private _$authUser = this._store.selectSignal(UserState.userState);

    constructor() {
        this._titleService.setTitle('Select Game');
        this._navigationState = injectNavigationState<NotesPageConfig>();
        this._returnUrl = this._navigationState?.returnUrl || '/plays';

        this._store.dispatch(new FetchedRecentPlayedGames(this._$authUser()?.uid as string, 20));
    }

    ngOnDestroy(): void {
        this._store.dispatch(new ResetSearchResults());
    }

    protected skip(): void {
        this._openDialog('200ms', '200ms');
        const selectedGame = this.$selectedLogPlay();

        this._store.dispatch([
            new FetchExpansionsForGame(selectedGame?.gameId ?? ''),
            new FetchVariants(selectedGame?.gameId ?? '')
        ]).subscribe(() => {
            if (this.dialogRef) {
                this.dialogRef.close();
            }

            this._setupFlowListener();
        });
    }

    protected handleItem(gameId: string): void {
        this._openDialog('200ms', '200ms');

        this._store.dispatch([
            new StartDraftSessionPlay(gameId, this._$authUser()?.uid as string),
            new FetchExpansionsForGame(gameId),
            new FetchVariants(gameId)
        ]).subscribe(() => {
            if (this.dialogRef) {
                this.dialogRef.close();
            }

            this._setupFlowListener();
        });
    }

    protected onBackHandler() {
        this._router.navigate([this._returnUrl], {
            state: { returnUrl: this._navigationState?.previousReturnUrl },
            replaceUrl: true
        });
    }

    protected searchHander(query: string): void {
        this._store.dispatch(new SearchGame(query));
    }

    protected onSearchClear(): void {
        this._store.dispatch(new ResetSearchResults());
    }

    private _setupFlowListener() {
        this._navigateToStep();
    }

    private _navigateToStep(): void {
        const state = {
            returnUrl: '/log-play/search',
            previousReturnUrl: this._navigationState?.returnUrl
        };

        this._router.navigate(['/', 'log-play', 'expansion'], { state });
    }

    private _openDialog(enterAnimationDuration: string, exitAnimationDuration: string) {
        this.dialogRef = this._dialog.open(LoadingDialog, {
            width: '375px',
            disableClose: true,
            data: { label: 'Fetching game data...' },
            enterAnimationDuration,
            exitAnimationDuration,
        });
    }

    protected removeTemplateKeyword() {
        const selectedLogPlay = this.$selectedLogPlay();

        if (!selectedLogPlay?.id) {
            return;
        }

        this._store.dispatch(new RemoveSessionPlay(selectedLogPlay.id));
        this._openSnackBar();
    }

    private _openSnackBar() {
        this._snackBar.open('Session play has been removed from your drafts', undefined, {
            duration: 5000
        });
    }
}
