import { Component, inject } from '@angular/core';
import { Store } from '@ngxs/store';
import { LoginWithGoogle } from '../../shared/data-access/user/user.actions';
import { Title } from '@angular/platform-browser';
import { NgOptimizedImage } from '@angular/common';
import { APP_VERSION } from '../../../environments/app-version';

@Component({
    selector: 'app-login',
    templateUrl: './login.page.html',
    styleUrls: ['./login.page.scss'],
    standalone: true,
    imports: [NgOptimizedImage]
})
export class LoginPage {
    private _store = inject(Store);
    private titleService = inject(Title);
    protected readonly version = APP_VERSION;

    constructor() {
        this.titleService.setTitle(`Meepleit - Board Game Tracker`);
    }

    protected onLogin() {
        this._store.dispatch(new LoginWithGoogle());
    }
}
