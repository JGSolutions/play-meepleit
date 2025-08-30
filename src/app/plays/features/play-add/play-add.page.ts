import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { UsersActions } from '../../../shared/data-access/user/user.actions';
import { Router } from '@angular/router';

@Component({
    selector: 'app-play-add',
    templateUrl: './play-add.page.html',
    styleUrls: ['./play-add.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule
    ],
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayAddPage implements OnInit {
    constructor(
        private _store: Store,
        private titleService: Title,
        private _router: Router,
    ){}

    ngOnInit(): void {
        this.titleService.setTitle('Board tracker');
    }

    protected onSignOut() {
        this._store.dispatch(new UsersActions.SignOut()).subscribe(() => {
            this._router.navigate(['/', 'login'])
        });
    }
}
