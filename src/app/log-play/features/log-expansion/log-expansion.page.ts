import { Component, inject } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { LogPlayState } from '../../data-access/log-play/log-play.state';
import { IGameItemData } from '../../../shared/ui/game-item/game-item.types';
import { GameItem } from '../../../shared/ui/game-item/game-item';
import { FetchGameFeatureDetailsFromFirestore, SetSelectedExpansion } from '../../data-access/log-play/log-play.actions';

@Component({
    selector: 'app-log-expansion',
    templateUrl: './log-expansion.page.html',
    styleUrls: ['./log-expansion.page.scss'],
    imports: [
        MatButtonModule,
        MatIconModule,
        GameItem,
        MatToolbarModule
    ]
})
export class LogExpansionPage {
    private _store = inject(Store);
    private _titleService = inject(Title);

    protected $expansionsApi = this._store.selectSignal(LogPlayState.expansionsApi);

    constructor() {
        this._titleService.setTitle('Select Expansion');
    }

    protected onItemClickHandler(evt: IGameItemData): void {
        this._store.dispatch([
            new SetSelectedExpansion(evt.id, evt.name, 'https://via.placeholder.com/150'),
            new FetchGameFeatureDetailsFromFirestore(evt.id),
        ]);
    }
}
