import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Store } from '@ngxs/store';
import { LogPlayState } from '../../data-access/log-play/log-play.state';
import { GameFeatureItem } from '../../../shared/ui/game-feature-item/game-feature-item';
import { MatIconModule } from '@angular/material/icon';
import { SetSelectedScenario } from '../../data-access/log-play/log-play.actions';
import { Router } from '@angular/router';

@Component({
    selector: 'app-log-scenario',
    templateUrl: './log-scenario.page.html',
    styleUrls: ['./log-scenario.page.scss'],
    imports: [MatButtonModule, MatToolbarModule, MatIconModule, GameFeatureItem],
})
export class LogScenarioPage {
    private _titleService = inject(Title);
    private _store = inject(Store);
    private _router = inject(Router);

    protected $scenarios = this._store.selectSignal(LogPlayState.scenariosForSelectedGame);
    protected $selectedLogPlay = this._store.selectSignal(LogPlayState.selectedLogPlay);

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
