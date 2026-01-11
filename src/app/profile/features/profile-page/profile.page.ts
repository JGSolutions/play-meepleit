import { Component, inject } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { Title } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { UserState } from '../../../shared/data-access/user/user.state';

@Component({
    selector: 'app-profile-page',
    templateUrl: './profile.page.html',
    styleUrls: ['./profile.page.scss'],
    imports: [
    MatButtonModule,
    MatToolbarModule,
    MatIconModule,
    RouterModule,
],
})
export class ProfilePage {
    private _store = inject(Store);
    private _titleService = inject(Title);

    private _$authUser = this._store.selectSignal(UserState.userState);

    constructor() {
        this._titleService.setTitle('Profile');
    }
}
