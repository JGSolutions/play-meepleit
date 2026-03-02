import { Component, DestroyRef, inject, signal } from '@angular/core';
import { injectNavigationState } from '../../../shared/utils/navigation.utils';
import { NotesPageConfig } from '../log-notes/notes.types';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { SessionPlayState } from '../../data-access/session-play/session-play.state';
import { GameItem } from '../../../shared/ui/game-item/game-item';
import { FetchedRecentPlayedGames, RemoveSessionPlay, ResetSearchResults, SearchGame, StartDraftSessionPlay } from '../../data-access/session-play/session-play.actions';
import { PlayFlowStep } from '../../data-access/session-play/session-play.types';
import { UserState } from '../../../shared/data-access/user/user.state';
import { LoadingDialog } from '../../../shared/ui/loading-dialog/loading-dialog';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { AsyncPipe, DatePipe } from '@angular/common';
import { MatChipsModule } from '@angular/material/chips';
import { FetchVariants } from '../../../shared/data-access/variants/variant.actions';
import { FetchExpansionsForGame } from '../../../shared/data-access/expansion/expansion.actions';
import { ExpansionState } from '../../../shared/data-access/expansion/expansion.state';
import { IExpansion } from '../../../shared/data-access/expansion/expansion.types';
import {
    MatSnackBar
} from '@angular/material/snack-bar';
@Component({
    selector: 'app-log-game',
    templateUrl: './log-game.page.html',
    styleUrls: ['./log-game.page.scss'],
    imports: [
        MatButtonModule,
        ReactiveFormsModule,
        MatToolbarModule,
        MatIcon,
        GameItem,
        DatePipe,
        MatChipsModule,
        AsyncPipe
    ],
})
export class LogGamePage {
    private _titleService = inject(Title);
    private _store = inject(Store);
    private _router = inject(Router);
    private _dialog = inject(MatDialog);
    private _destroyRef = inject(DestroyRef);
    private _snackBar = inject(MatSnackBar);

    private _navigationState: NotesPageConfig | null = null;
    private _returnUrl: string;

    readonly templateKeywords = signal(['Terraforming Mars']);

    protected searchControl = new FormControl<string>('', { nonNullable: true });
    protected $expansions = this._store.selectSignal(ExpansionState.selectors.expansionsByGameId);
    protected $combinedScenariosForGameAndExpansions = this._store.selectSignal(SessionPlayState.combinedScenariosForGameAndExpansions);
    protected $combinedFactionsForGameAndExpansions = this._store.selectSignal(SessionPlayState.combinedFactionsForGameAndExpansions);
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

        this.searchControl.valueChanges.pipe(
            filter((value) => value === ''),
            takeUntilDestroyed(this._destroyRef)
        ).subscribe(() => {
            this._store.dispatch(new ResetSearchResults());
        });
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

            this._setupFlowListener(selectedGame?.gameId ?? '');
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

            this._setupFlowListener(gameId);
        });
    }

    protected onBackHandler() {
        this._router.navigate([this._returnUrl], {
            state: { returnUrl: this._navigationState?.previousReturnUrl },
            replaceUrl: true
        });
    }

    protected searchHander(): void {
        this._store.dispatch(new SearchGame(this.searchControl.value ?? ''));
    }

    private _setupFlowListener(gameId: string) {
        const nextStep = this._resolveNextStep(
            this.$combinedFactionsForGameAndExpansions(),
            this.$combinedScenariosForGameAndExpansions(),
            this.$expansions()[gameId] ?? []
        );

        this._navigateToStep(nextStep);
    }

    private _resolveNextStep(factions: string[], scenarios: string[], expansions: IExpansion[]) {
        if (expansions.length > 0) {
            return 'expansion';
        }

        if (factions.length > 0) {
            return 'faction';
        }

        if (scenarios.length > 0) {
            return 'scenario';
        }

        return 'summary';
    }

    private _navigateToStep(step: PlayFlowStep): void {
        const state = {
            returnUrl: '/log-play/search',
            previousReturnUrl: this._navigationState?.returnUrl
        };

        switch (step) {
            case 'expansion':
                this._router.navigate(['/', 'log-play', 'expansion'], { state });
                break;
            case 'faction':
                this._router.navigate(['/', 'log-play', 'faction'], { state });
                break;
            case 'scenario':
                this._router.navigate(['/', 'log-play', 'scenario'], { state });
                break;
            default:
                this._router.navigate(['/', 'log-play', 'summary'], { state });
        }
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
