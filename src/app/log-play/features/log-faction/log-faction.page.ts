import { Component, computed, inject, Signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Store } from '@ngxs/store';
import { LogPlayState } from '../../data-access/log-play/log-play.state';
import { GameFeatureItem } from '../../../shared/ui/game-feature-item/game-feature-item';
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
    private _store = inject(Store);

    private $gameFeatureDetails = this._store.selectSignal(LogPlayState.gameFeatureDetails);
    private $selectedLogPlayGame = this._store.selectSignal(LogPlayState.selectedLogPlayGame);
    private $selectedLogPlayExpansion = this._store.selectSignal(LogPlayState.selectedLogPlayExpansion);

    protected baseGameFactions: Signal<string[]> = computed(() => {
        const gameFeatureDetails = this.$gameFeatureDetails();
        const selectedLogPlayGame = this.$selectedLogPlayGame();
        // const selectedLogPlayExpansion = this.$selectedLogPlayExpansion();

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
        this._titleService.setTitle('Log Faction');
    }

    protected onItemClickHandler(name: string) {
        console.log(name);
    }
}
