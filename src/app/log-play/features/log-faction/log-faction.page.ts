import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Store } from '@ngxs/store';
import { LogPlayState } from '../../data-access/log-play/log-play.state';
import { GameFeatureItem } from '../../../shared/ui/game-item copy/game-feature-item';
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
    private titleService = inject(Title);
    private _store = inject(Store);

    private $gameFeatureDetails = this._store.selectSignal(LogPlayState.gameFeatureDetails);

    constructor() {
        this.titleService.setTitle('Log Faction');

        console.log(this.$gameFeatureDetails());
    }

    protected onItemClickHandler(name: string) {
        console.log(name);
    }
}
