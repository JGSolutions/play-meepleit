import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { Title } from '@angular/platform-browser';
import { UsersActions } from '../../../shared/data-access/user/user.actions';
import { Router, RouterModule } from '@angular/router';
import { UserState } from '../../../shared/data-access/user/user.state';
@Component({
    selector: 'app-plays-list',
    templateUrl: './plays-list.page.html',
    styleUrls: ['./plays-list.page.scss'],
    imports: [
    MatButtonModule,
    MatToolbarModule,
    MatIconModule,
    RouterModule
],
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaysListPage implements OnInit {
    constructor(
        private _store: Store,
        private titleService: Title,
        private _router: Router,
    ){
        this._store.select(UserState.userState).subscribe((user) => {
            console.log(user);
        });
    }

    ngOnInit(): void {
        this.titleService.setTitle('Board tracker');
    }

    protected onSignOut() {
        this._store.dispatch(new UsersActions.SignOut()).subscribe(() => {
            this._router.navigate(['/', 'login']);
        });
    }
}
