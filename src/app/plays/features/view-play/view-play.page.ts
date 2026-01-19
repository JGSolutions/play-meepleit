import { Component, inject, signal } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { UserState } from '../../../shared/data-access/user/user.state';
import { ILogPlay } from '../../../shared/types/plays.types';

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
    private _route = inject(ActivatedRoute);
    // private _destroyRef = inject(DestroyRef);

    readonly templateKeywords = signal(['Terraforming Mars']);

    private _$authUser = this._store.selectSignal(UserState.userState);
    protected sessionPlay: ILogPlay;

    constructor() {
        this._titleService.setTitle('Edit Play');

        this.sessionPlay = this._route.snapshot.data['play'];
    }
}
