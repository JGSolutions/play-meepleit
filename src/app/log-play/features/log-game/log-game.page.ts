import { Component, DestroyRef, inject } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { LogPlayState } from '../../data-access/log-play/log-play.state';
import { GameItem } from '../../../shared/ui/game-item/game-item';
import { FetchedRecentPlayedGames, FetchExpansionsForGame, FetchGameFeatureDetailsFromFirestore, ResetLogPlayState, ResetSearchResults, SearchGame, SetSelectedGame } from '../../data-access/log-play/log-play.actions';
import { IGameBoardDetail, IGameFeatureDetails } from '../../../shared/types/board-game.types';
import { ILogPlayGame, PlayFlowStep } from '../../data-access/log-play/log-play.types';
import { IGameItemData } from '../../../shared/ui/game-item/game-item.types';
import { UserState } from '../../../shared/data-access/user/user.state';
import { LoadingDialog } from '../../../shared/ui/loading-dialog/loading-dialog';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { DatePipe } from '@angular/common';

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
    RouterLink,
    DatePipe
],
})
export class LogGamePage {
    private _titleService = inject(Title);
    private _store = inject(Store);
    private _router = inject(Router);
    private _dialog = inject(MatDialog);
    private _destroyRef = inject(DestroyRef);

    protected searchControl = new FormControl<string>('', { nonNullable: true });
    protected $expansions = this._store.selectSignal(LogPlayState.expansionsApi);
    protected $gameFeatureDetailsForGame = this._store.selectSignal(LogPlayState.gameFeatureDetailsForGame);
    protected searchedGameResults = this._store.selectSignal(LogPlayState.searchedGameResults);
    protected $findSearchedGame = this._store.selectSignal(LogPlayState.findSearchedGame);
    protected $recentPlays = this._store.selectSignal(LogPlayState.recentPlays);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    protected dialogRef!: MatDialogRef<LoadingDialog, any>;

    private _$authUser = this._store.selectSignal(UserState.userState);

    constructor() {
        this._titleService.setTitle('Select Game');

        this._store.dispatch(new FetchedRecentPlayedGames(this._$authUser()?.uid as string, 20));

        this.searchControl.valueChanges.pipe(
            filter((value) => value === ''),
            takeUntilDestroyed(this._destroyRef)
        ).subscribe(() => {
            this._store.dispatch(new ResetSearchResults());
        });
    }

    protected onItemClickHandler(game: IGameItemData): void {
        const gameFound = this.$findSearchedGame()(game.id);

        const data: ILogPlayGame = {
            gameId: game.id,
            gameName: gameFound.rawName,
            gameImage: game.image,
            categories: gameFound.categories,
            mechanics: gameFound.mechanics,
            yearPublished: gameFound.yearPublished
        };

        this._openDialog('200ms', '200ms');

        this._store.dispatch([
            new SetSelectedGame(data, this._$authUser()?.uid as string),
            new FetchExpansionsForGame(game.id),
            new FetchGameFeatureDetailsFromFirestore(game.id)
        ]).subscribe(() => {
            if (this.dialogRef) {
                this.dialogRef.close();
            }

            this._setupFlowListener();
        });
    }

    protected searchHander(): void {
        this._store.dispatch(new SearchGame(this.searchControl.value ?? ''));
    }

    private _setupFlowListener() {
        const nextStep = this._resolveNextStep(
            this.$gameFeatureDetailsForGame() as IGameFeatureDetails,
            this.$expansions() as IGameBoardDetail[]
        );

        this._navigateToStep(nextStep);
    }

    private _resolveNextStep(details: IGameFeatureDetails, expansions: IGameBoardDetail[]) {
        if (expansions.length > 0) {
            return 'expansion';
        }

        if (details.factions.length > 0) {
            return 'faction';
        }

        if (details.scenarios.length > 0) {
            return 'scenario';
        }

        return 'summary';
    }

    private _navigateToStep(step: PlayFlowStep): void {
        switch (step) {
            case 'expansion':
                this._router.navigate(['/', 'log-play', 'expansion']);
                break;
            case 'faction':
                this._router.navigate(['/', 'log-play', 'faction']);
                break;
            case 'scenario':
                this._router.navigate(['/', 'log-play', 'scenario']);
                break;
            default:
                this._router.navigate(['/', 'log-play', 'summary']);
        }
    }

    private _openDialog(enterAnimationDuration: string, exitAnimationDuration: string) {
        this.dialogRef = this._dialog.open(LoadingDialog, {
            width: '375px',
            data: { label: 'Retrieving game information, please wait.' },
            enterAnimationDuration,
            exitAnimationDuration,
        });
    }

    protected resetLogPlayState(): void {
        this._store.dispatch(new ResetLogPlayState());
    }
}
