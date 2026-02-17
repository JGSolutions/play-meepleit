import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Store } from '@ngxs/store';
import { LoginWithGoogle } from '../../shared/data-access/user/user.actions';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';

@Component({
    selector: 'app-login',
    templateUrl: './login.page.html',
    styleUrls: ['./login.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule
    ],
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
    private _store = inject(Store);
    private titleService = inject(Title);

    constructor() {
        this.titleService.setTitle(`Meepleit - Board Game Tracker`);
    }

    protected onLogin() {
        this._store.dispatch(new LoginWithGoogle());
    }
}
