import { Component, computed, inject, Signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Store } from '@ngxs/store';
import { SessionPlayState } from '../../data-access/session-play/session-play.state';
import { GameFeatureItem } from '../../../shared/ui/game-feature-item/game-feature-item';
import { MatIconModule } from '@angular/material/icon';
import { SetSelectedScenario } from '../../data-access/session-play/session-play.actions';
import { Router, RouterModule } from '@angular/router';

@Component({
    selector: 'app-log-scenario',
    templateUrl: './log-scenario.page.html',
    styleUrls: ['./log-scenario.page.scss'],
    imports: [MatButtonModule, MatToolbarModule, MatIconModule, GameFeatureItem, RouterModule],
})
export class LogScenarioPage {
    private _titleService = inject(Title);
    private _store = inject(Store);
    private _router = inject(Router);

    protected $selectedLogPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    protected $gameFeatureDetails = this._store.selectSignal(SessionPlayState.selectors.gameFeatureDetails);
    protected $expansionsApi = this._store.selectSignal(SessionPlayState.selectors.expansionsApi);
    protected $expansionsById = this._store.selectSignal(SessionPlayState.expansionsById);

    protected baseGameScenarios: Signal<string[]> = computed(() => {
        const gameFeatureDetails = this.$gameFeatureDetails();
        const selectedLogPlay = this.$selectedLogPlay();

        if (!gameFeatureDetails || !selectedLogPlay || !selectedLogPlay.gameId) {
            return [];
        }

        return gameFeatureDetails[selectedLogPlay.gameId].scenarios;
    });

    protected $expansionScenarios: Signal<Record<string, string[]>> = computed(() => {
        const gameFeatureDetails = this.$gameFeatureDetails();
        const selectedLogPlay = this.$selectedLogPlay();

        if (!gameFeatureDetails || !selectedLogPlay || !selectedLogPlay.expansionIds) {
            return {};
        }

        return selectedLogPlay.expansionIds.reduce<Record<string, string[]>>(
            (acc, id) => {
                acc[id] = gameFeatureDetails[id]?.scenarios || [];
                return acc;
            },
            {}
        );
    });

    constructor() {
        this._titleService.setTitle('Select Scenario');
    }

    protected onItemClickHandler(name: string) {
        this._store.dispatch(new SetSelectedScenario(name)).subscribe(() => {
            this._router.navigate(['/', 'log-play', 'summary']);
        });
    }

    protected handleSkip() {
        this._router.navigate(['/', 'log-play', 'summary']);
    }

    protected onBackClickHandler() {
        window.history.back();
    }
}
