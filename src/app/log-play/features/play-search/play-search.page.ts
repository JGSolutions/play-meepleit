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
import { FetchExpansionsForGame, FetchFeatureGameDetails, SearchGame } from '../../data-access/log-play/log-play.actions';
import { IGameItemData } from '../../../shared/ui/game-item/game-item.types';
import { filter } from 'rxjs';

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

        this.featureGameDetails$.pipe(
            filter((res) => !!res)
        ).subscribe((res) => {
            console.log('featureGameDetails', res);
        });

        this.expansionsApi$.pipe(
            filter((res) => !!res)
        ).subscribe((res) => {
            console.log('expansionsApi', res);

            if (res.length > 0) {
                this._router.navigate(['/', 'plays', 'expansion']);
            }
        });
    }

    onItemClickHandler(evt: IGameItemData) {
        this._store.dispatch([
            new FetchExpansionsForGame(evt.id),
            new FetchFeatureGameDetails(evt.id)
        ]);

        /**
         * 1. fetch expansions for game
         * 2. check if fractions and senarios exist for game.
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
}
