import { Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { Title } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { FetchPlays } from '../../data-access/list-plays/list-plays.actions';
import { UserState } from '../../../shared/data-access/user/user.state';
@Component({
    selector: 'app-list-plays',
    templateUrl: './list-plays.page.html',
    styleUrls: ['./list-plays.page.scss'],
    imports: [
    MatButtonModule,
    MatToolbarModule,
    MatIconModule,
    RouterModule
],
})
export class ListPlaysPage implements OnInit {
    private _store = inject(Store);
    private _titleService = inject(Title);

    private _$user = this._store.selectSignal(UserState.userState);

    constructor() {
        this._titleService.setTitle('Plays');
    }

    ngOnInit(): void {
        this._store.dispatch(new FetchPlays(this._$user()?.uid as string));
    }
    // protected onSignOut() {
    //     this._store.dispatch(new SignOut()).subscribe(() => {
    //         this._router.navigate(['/', 'login']);
    //     });
    // }
}
