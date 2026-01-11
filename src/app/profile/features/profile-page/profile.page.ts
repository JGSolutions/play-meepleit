import { Component, inject } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { UserState } from '../../../shared/data-access/user/user.state';
import { IProfile } from '../../../shared/data-access/user/user.types';
import { MatTabsModule } from '@angular/material/tabs';

@Component({
    selector: 'app-profile-page',
    templateUrl: './profile.page.html',
    styleUrls: ['./profile.page.scss'],
    imports: [
    MatButtonModule,
    MatToolbarModule,
    MatIconModule,
    RouterModule,
    MatTabsModule
],
})
export class ProfilePage {
    private _store = inject(Store);
    private _titleService = inject(Title);
    private _route = inject(ActivatedRoute);

    private _$authUser = this._store.selectSignal(UserState.userState);
    protected userProfile: IProfile;

    constructor() {
        this._titleService.setTitle('Profile');

        this.userProfile = this._route.snapshot.data['profile'];
    }
}
