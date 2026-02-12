import { Component, DestroyRef, inject } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { UserState } from '../../../shared/data-access/user/user.state';
import { CollapsibleToolbarDirective } from '../../../shared/directives/collapsible-toolbar.directive';
import { ListPlayItem } from '../../ui/list-play-item/game-item/list-play-item';
import { FetchAIFeedback, FetchPlaysForGame } from '../../data-access/game-profile/game-profile.actions';
import { GameProfileState } from '../../data-access/game-profile/game-profile.state';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IOutcome } from '../../../shared/types/plays.types';
import { StatCardComponent } from '../../../profile/ui/stat-card/stat-card';

@Component({
    selector: 'app-game-profile',
    templateUrl: './game-profile.page.html',
    styleUrls: ['./game-profile.page.scss'],
    imports: [
    MatButtonModule,
    MatToolbarModule,
    MatCardModule,
    MatIconModule,
    RouterModule,
    CollapsibleToolbarDirective,
    ListPlayItem,
    StatCardComponent,
    MatExpansionModule
],
})
export class GameProfilePage {
    private _store = inject(Store);
    private _route = inject(ActivatedRoute);
    private _destroyRef = inject(DestroyRef);
    private _titleService = inject(Title);

    public $plays = this._store.selectSignal(GameProfileState.selectors.plays);
    public $aiFeedback = this._store.selectSignal(GameProfileState.selectors.aiFeedback);
    public $gameDetails = this._store.selectSignal(GameProfileState.getGameDetails);
    public $highestScore = this._store.selectSignal(GameProfileState.highestScore);
    public $lowestScore = this._store.selectSignal(GameProfileState.lowestScore);
    public $winPercentRate = this._store.selectSignal(GameProfileState.winPercentRate);
    public $authUser = this._store.selectSignal(UserState.userState);
    public outcome = IOutcome;

    constructor() {
        this._titleService.setTitle(this.$gameDetails()?.gameName || 'Game Profile');

        this._route.paramMap.pipe(
            takeUntilDestroyed(this._destroyRef)
        ).subscribe((params) => {
            const gameId = params.get('gameId');

            if (gameId) {
                this._store.dispatch([
                    new FetchPlaysForGame(this.$authUser()?.uid || '', gameId),
                    new FetchAIFeedback(this.$authUser()?.uid || '', gameId),
                    // new FetchExpansionsForGame(gameId)
                ]);
            }
        });
    }

    protected onItemClickHandler(id: string) {
        console.log(id);
    }
}
