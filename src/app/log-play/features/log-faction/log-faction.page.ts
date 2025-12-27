import { Component, computed, inject, Signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Store } from '@ngxs/store';
import { LogPlayState } from '../../data-access/log-play/log-play.state';
import { GameFeatureItem } from '../../../shared/ui/game-feature-item/game-feature-item';
import { SetSelectFaction } from '../../data-access/log-play/log-play.actions';
import { PlayFlowStep } from '../../data-access/log-play/log-play.types';
import { Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-log-faction',
    templateUrl: './log-faction.page.html',
    styleUrls: ['./log-faction.page.scss'],
    imports: [MatButtonModule, MatToolbarModule, GameFeatureItem, MatIconModule, RouterModule],
})
export class LogFactionPage {
    private _titleService = inject(Title);
    private _router = inject(Router);
    private _store = inject(Store);

    protected $gameFeatureDetails = this._store.selectSignal(LogPlayState.gameFeatureDetails);
    protected $selectedLogPlayGame = this._store.selectSignal(LogPlayState.selectedLogPlayGame);
    protected $selectedLogPlayExpansion = this._store.selectSignal(
        LogPlayState.selectedLogPlayExpansion,
    );

    protected $selectedLogPlayFaction = this._store.selectSignal(
        LogPlayState.selectedLogPlayFaction,
    );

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

    protected $combinedScernarios: Signal<string[]> = computed(() => {
        const selectedLogGame = this.$selectedLogPlayGame();
        const selectedLogExpansion = this.$selectedLogPlayExpansion();
        const features = this.$gameFeatureDetails();

        if (!selectedLogGame || !selectedLogExpansion || !features) {
            return [];
        }

        const gameScenarios = features[selectedLogGame.id].scenarios;
        const expScenarios = features[selectedLogExpansion.id].scenarios;

        return [...gameScenarios, ...expScenarios];
    });

    constructor() {
        this._titleService.setTitle('Select Faction');
    }

    protected onItemClickHandler(name: string) {
        this._store.dispatch(new SetSelectFaction(name)).subscribe(() => {
            const resolvedStep = this._resolveNextStep(this.$combinedScernarios());
            this._navigateToStep(resolvedStep);
        });
    }

    private _resolveNextStep(details: string[]): PlayFlowStep {
        if (details.length > 0) {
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
