import { Component, inject, signal } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { UserState } from '../../../shared/data-access/user/user.state';

@Component({
    selector: 'app-view-play',
    templateUrl: './view-play.page.html',
    styleUrls: ['./view-play.page.scss'],
    imports: [
    MatButtonModule,
    MatToolbarModule,
    MatIcon,
    RouterLink,
    // DatePipe
],
})
export class ViewPlayPage {
    private _titleService = inject(Title);
    private _store = inject(Store);
    // private _destroyRef = inject(DestroyRef);

    readonly templateKeywords = signal(['Terraforming Mars']);

    private _$authUser = this._store.selectSignal(UserState.userState);

    constructor() {
        this._titleService.setTitle('Edit Play');
        // this._store.dispatch(new FetchedRecentPlayedGames(this._$authUser()?.uid as string, 20));
    }
}
