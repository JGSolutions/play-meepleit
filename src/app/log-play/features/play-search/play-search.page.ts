import { Component, inject } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { MatInputModule } from '@angular/material/input';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { LogPlayState } from '../../data-access/log-play/log-play.state';
import { GameItem } from '../../../shared/ui/game-item/game-item';
import { FetchExpansionsForGame, FetchExsitingGameFeatureDetailsFromFirestore, SearchGame } from '../../data-access/log-play/log-play.actions';
import { IGameItemData } from '../../../shared/ui/game-item/game-item.types';
import { combineLatest, filter, take } from 'rxjs';
import { IGameBoardDetail, IGameFeatureDetails } from '../../../shared/types/board-game.types';
import { PlayFlowStep } from '../../data-access/log-play/log-play.types';

@Component({
    selector: 'app-play-search',
    templateUrl: './play-search.page.html',
    styleUrls: ['./play-search.page.scss'],
    imports: [MatButtonModule, MatInputModule, ReactiveFormsModule, MatToolbarModule, MatIcon, GameItem],
})
export class PlaySearchPage {
    private _titleService = inject(Title);
    private _store = inject(Store);
    private _router = inject(Router);

    protected searchControl = new FormControl<string>('', { nonNullable: true });
    protected searchedGameResults = this._store.selectSignal(LogPlayState.searchedGameResults);
    protected featureGameDetails$ = this._store.select(LogPlayState.featureGameDetails);
    protected expansionsApi$ = this._store.select(LogPlayState.expansionsApi);

    constructor() {
        this._titleService.setTitle('Search Game');

        this._setupFlowListener();
    }

    protected onItemClickHandler(evt: IGameItemData): void {
        this._store.dispatch([
            new FetchExpansionsForGame(evt.id),
            // new FetchFeatureGameDetails(evt.id),
            new FetchExsitingGameFeatureDetailsFromFirestore(evt.id)
        ]);

        /**
         * 1. fetch expansions for game
         * 2. check if fractions and senarios exist for game in firestore.
         * 3. if yes, make a firestore request, if no make a request for AI to get details and populate firestore
         * 4. Once data is populated, navigate to proper page. Starting with expansion page.
         * then navigate to faction page then scenario page.
         */
    }

    protected goBack() {
        this._router.navigate(['/', 'plays']);
    }

    protected searchHander(): void {
        this._store.dispatch(new SearchGame(this.searchControl.value ?? ''));
    }

    private _setupFlowListener() {
        combineLatest([
            this.featureGameDetails$,
            this.expansionsApi$
        ]).pipe(
            filter(([details, expansions]) => !!details && !!expansions),
            take(1)
        ).subscribe(([details, expansions]) => {
            const nextStep = this._resolveNextStep(
                details as IGameFeatureDetails,
                expansions as IGameBoardDetail[]
            );

        //     if (details.factions.length > 0) {
        //         this._navigateToStep('faction');
        //     }

        //     if (details.scenarios.length > 0) {
        //         this._navigateToStep('scenario');
        // }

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

    private _navigateToStep(step: PlayFlowStep) {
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
}
