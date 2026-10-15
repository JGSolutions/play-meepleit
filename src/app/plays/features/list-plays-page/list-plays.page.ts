import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { Title } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { FetchPlays } from '../../data-access/list-plays/list-plays.actions';
import { UserState } from '../../../shared/data-access/user/user.state';
import { ListPlaysState } from '../../data-access/list-plays/list-plays.state';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ListPlayItem } from '../../ui/list-play-item/game-item/list-play-item';
import { Logo } from '../../../shared/ui/logo/logo';
import { CollapsibleToolbarDirective } from '../../../shared/directives/collapsible-toolbar.directive';
import { OverlayTriggerDirective } from '../../../shared/ui/overlay-trigger/overlay-trigger.directive';
import { SignOut } from '../../../shared/data-access/user/user.actions';
import { UserMenuComponent } from '../../../shared/ui/user-menu/user-menu.component';
import { FetchHasDraftSessionPlay } from '../../../log-play/data-access/session-play/session-play.actions';
import { SessionPlayState } from '../../../log-play/data-access/session-play/session-play.state';
import { AsyncPipe } from '@angular/common';
import { Draft } from '../../ui/draft';
import { ImportBgg } from '../../ui/import-bgg';
@Component({
    selector: 'app-list-plays',
    templateUrl: './list-plays.page.html',
    styleUrls: ['./list-plays.page.scss'],
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
    MatButtonModule,
    MatToolbarModule,
    MatIconModule,
    RouterModule,
    ListPlayItem,
    Logo,
    CollapsibleToolbarDirective,
    OverlayTriggerDirective,
    UserMenuComponent,
    AsyncPipe,
    MatProgressSpinnerModule,
    Draft,
    ImportBgg
],
})
export class ListPlaysPage {
    private _store = inject(Store);
    private _titleService = inject(Title);

    public $plays = this._store.selectSignal(ListPlaysState.selectors.plays);
    public $groupedPlays = this._store.selectSignal(ListPlaysState.groupedSessionPlays);
    public hasDraftSessionPlay$ = this._store.select(SessionPlayState.selectors.hasDraftSessionPlay);
    public $selectedLogPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    public $authUser = this._store.selectSignal(UserState.userState);

    constructor() {
        this._titleService.setTitle('Plays - MeepleIt Stats');

        this._store.dispatch([
            new FetchPlays(this.$authUser()?.uid as string),
            new FetchHasDraftSessionPlay(this.$authUser()?.uid as string),
            // new MigrateStats(this.$authUser()?.uid as string)
        ]);
    }

    protected onLogout() {
        this._store.dispatch(new SignOut());
    }
}
