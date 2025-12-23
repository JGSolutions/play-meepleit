import { Component, inject } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { MatInputModule } from '@angular/material/input';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { LogPlayState } from '../../data-access/log-play/log-play.state';
import { GameItem } from '../../../shared/ui/game-item/game-item';
import { FetchExpansionsForGame, FetchGameFeatureDetailsFromFirestore, SearchGame, SetSelectedGame } from '../../data-access/log-play/log-play.actions';
import { combineLatest, filter, take } from 'rxjs';
import { IGameBoardDetail, IGameFeatureDetails } from '../../../shared/types/board-game.types';
import { PlayFlowStep } from '../../data-access/log-play/log-play.types';
import { IGameItemData } from '../../../shared/ui/game-item/game-item.types';
import { ILogPlayGame } from '../../../shared/types/log-play.types';
import { UserState } from '../../../shared/data-access/user/user.state';
import { LoadingDialog } from '../../../shared/ui/loading-dialog/loading-dialog';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

@Component({
    selector: 'app-log-game',
    templateUrl: './log-game.page.html',
    styleUrls: ['./log-game.page.scss'],
    imports: [
    MatButtonModule,
    MatInputModule,
    ReactiveFormsModule,
    MatToolbarModule,
    MatIcon,
    GameItem,
    RouterLink
],
})
export class LogGamePage {
    private _titleService = inject(Title);
    private _store = inject(Store);
    private _router = inject(Router);
    private _dialog = inject(MatDialog);

    protected searchControl = new FormControl<string>('', { nonNullable: true });
    protected expansions$ = this._store.select(LogPlayState.expansionsApi);
    protected gameFeatureDetailsForGame$ = this._store.select(LogPlayState.gameFeatureDetailsForGame);
    protected searchedGameResults = this._store.selectSignal(LogPlayState.searchedGameResults);
    protected $findSearchedGame = this._store.selectSignal(LogPlayState.findSearchedGame);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    protected dialogRef!: MatDialogRef<LoadingDialog, any>;

    private _$authUser = this._store.selectSignal(UserState.userState);

    constructor() {
        this._titleService.setTitle('Search Game');
        this._setupFlowListener();
    }

    protected onItemClickHandler(game: IGameItemData): void {
        const gameFound = this.$findSearchedGame()(game.id);

        const data: ILogPlayGame = {
            id: game.id,
            name: gameFound.rawName,
            image: game.image,
            categories: gameFound.categories,
            mechanics: gameFound.mechanics,
            yearPublished: gameFound.yearPublished
        };

        this._openDialog('200ms', '200ms');

        this._store.dispatch([
            new SetSelectedGame(data, this._$authUser()?.uid as string),
            new FetchExpansionsForGame(game.id),
            new FetchGameFeatureDetailsFromFirestore(game.id)
        ]);
    }

    protected searchHander(): void {
        this._store.dispatch(new SearchGame(this.searchControl.value ?? ''));
    }

    private _setupFlowListener() {
        combineLatest([
            this.expansions$,
            this.gameFeatureDetailsForGame$
        ]).pipe(
            filter(([expansions, gameFeatureDetailsForGame]) => !!expansions && !!gameFeatureDetailsForGame),
            take(1)
        ).subscribe(([expansions, gameFeatureDetailsForGame]) => {
            const nextStep = this._resolveNextStep(
                gameFeatureDetailsForGame as IGameFeatureDetails,
                expansions as IGameBoardDetail[]
            );

            if (this.dialogRef) {
                this.dialogRef.close();
            }

            this._navigateToStep(nextStep);
        });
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
}
