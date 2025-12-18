import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Store } from '@ngxs/store';
import { LogPlayState } from '../../data-access/log-play/log-play.state';
import { GameFeatureItem } from '../../../shared/ui/game-feature-item/game-feature-item';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-log-scenario',
    templateUrl: './log-scenario.page.html',
    styleUrls: ['./log-scenario.page.scss'],
    imports: [MatButtonModule, MatToolbarModule, MatIconModule, GameFeatureItem],
})
export class LogScenarioPage {
    private _titleService = inject(Title);
    private _store = inject(Store);

    protected $scenarios = this._store.selectSignal(LogPlayState.scenariosForSelectedGame);

    constructor() {
        this._titleService.setTitle('Select Faction');
    }

    protected onItemClickHandler(name: string) {
        console.log(name);
        // this._store.dispatch(new SetSelectFaction(name)).subscribe(() => {
        //     const resolvedStep = this._resolveNextStep(this.$combinedScernarios());
        //     this._navigateToStep(resolvedStep);
        // });
    }
}
