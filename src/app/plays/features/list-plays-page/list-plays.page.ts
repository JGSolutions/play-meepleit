import { Component, computed, inject } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { Title } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { FetchPlays } from '../../data-access/list-plays/list-plays.actions';
import { UserState } from '../../../shared/data-access/user/user.state';
import { ListPlaysState } from '../../data-access/list-plays/list-plays.state';
import { ListPlayItem } from '../../ui/list-play-item/game-item/list-play-item';
import { LogoComponent } from '../../../shared/ui/logo/logo';
import { orderBy as _orderBy } from 'lodash';
import { CollapsibleToolbarDirective } from '../../../shared/directives/collapsible-toolbar.directive';
import { OverlayTriggerDirective } from '../../../shared/ui/overlay-trigger/overlay-trigger.directive';
import { SignOut } from '../../../shared/data-access/user/user.actions';
import { UserMenuComponent } from '../../../shared/ui/user-menu/user-menu.component';

@Component({
    selector: 'app-list-plays',
    templateUrl: './list-plays.page.html',
    styleUrls: ['./list-plays.page.scss'],
    imports: [
    MatButtonModule,
    MatToolbarModule,
    MatIconModule,
    RouterModule,
    ListPlayItem,
    LogoComponent,
    CollapsibleToolbarDirective,
    OverlayTriggerDirective,
    UserMenuComponent
],
})
export class ListPlaysPage {
    private _store = inject(Store);
    private _titleService = inject(Title);

    public $plays = this._store.selectSignal(ListPlaysState.selectors.plays);
    public $groupedPlays = this._store.selectSignal(ListPlaysState.groupedSessionPlays);
    public $authUser = this._store.selectSignal(UserState.userState);

    public $orderedPlays = computed(() => {
        return _orderBy(this.$plays(), (e) => e.loggedDate, 'desc');
    });

    constructor() {
        this._titleService.setTitle('Plays');
        this._store.dispatch(new FetchPlays(this.$authUser()?.uid as string));
    }

    protected onItemClickHandler(id: string) {
        console.log(id);
    }

    protected onLogout() {
        this._store.dispatch(new SignOut());
    }
}
