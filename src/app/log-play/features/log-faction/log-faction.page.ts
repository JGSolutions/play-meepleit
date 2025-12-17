import { Component, computed, inject, Signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Store } from '@ngxs/store';
import { LogPlayState } from '../../data-access/log-play/log-play.state';
import { GameFeatureItem } from '../../../shared/ui/game-feature-item/game-feature-item';
import { SetSelectFaction } from '../../data-access/log-play/log-play.actions';
import { IGameFeatureDetails } from '../../../shared/types/board-game.types';
import { PlayFlowStep } from '../../data-access/log-play/log-play.types';
import { Router } from '@angular/router';
@Component({
    selector: 'app-log-faction',
    templateUrl: './log-faction.page.html',
    styleUrls: ['./log-faction.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule,
        GameFeatureItem
    ]
})
export class LogFactionPage {
    private _titleService = inject(Title);
    private _router = inject(Router);
    private _store = inject(Store);

    protected $gameFeatureDetails = this._store.selectSignal(LogPlayState.gameFeatureDetails);
    protected $selectedLogPlayGame = this._store.selectSignal(LogPlayState.selectedLogPlayGame);
    protected $selectedLogPlayExpansion = this._store.selectSignal(LogPlayState.selectedLogPlayExpansion);

    protected baseGameFactions: Signal<string[]> = computed(() => {
        const gameFeatureDetails = this.$gameFeatureDetails();
        const selectedLogPlayGame = this.$selectedLogPlayGame();

        if (!gameFeatureDetails || !selectedLogPlayGame) {
            return [];
        }

        return gameFeatureDetails[selectedLogPlayGame.id].factions;
    });

    protected expansionFactions: Signal<string[]> = computed(() => {
        const gameFeatureDetails = this.$gameFeatureDetails();
        const selectedLogPlayExpansion = this.$selectedLogPlayExpansion();

        if (!gameFeatureDetails || !selectedLogPlayExpansion) {
            return [];
        }

        return gameFeatureDetails[selectedLogPlayExpansion.id].factions;
    });

    constructor() {
        this._titleService.setTitle('Select Faction');
    }

    protected onItemClickHandler(name: string) {
        this._store.dispatch(new SetSelectFaction(name));
    }

    private _resolveNextStep(details: IGameFeatureDetails) {
        if (details.scenarios.length > 0) {
            return 'scenario';
        }

        return 'summary';
    }

    private _navigateToStep(step: PlayFlowStep) {
        switch (step) {
            case 'scenario':
                this._router.navigate(['/', 'log-play', 'scenario']);
                break;
            default:
                this._router.navigate(['/', 'log-play', 'summary']);
        }
    }
}
