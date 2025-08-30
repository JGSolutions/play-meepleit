import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { Store } from '@ngxs/store';
import { UsersActions } from '../../shared/data-access/user/user.actions';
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
export class LoginPage implements OnInit {

    constructor(
        private _store: Store,
        private titleService: Title,
        ){}

    ngOnInit(): void {
        const title = `Board Game Tracker - Stats & Score Logger`;

        this.titleService.setTitle(title);
    }

    protected onLogin() {
        this._store.dispatch(new UsersActions.LoginWithGoogle());
    }
}
