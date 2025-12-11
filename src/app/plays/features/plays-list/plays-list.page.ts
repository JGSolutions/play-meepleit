import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { Title } from '@angular/platform-browser';
import { Router, RouterModule } from '@angular/router';
import { SignOut } from '../../../shared/data-access/user/user.actions';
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
    private _store = inject(Store);
    private titleService = inject(Title);
    private _router = inject(Router);

    ngOnInit(): void {
        this.titleService.setTitle('Play Log List');
    }

    protected onSignOut() {
        this._store.dispatch(new SignOut()).subscribe(() => {
            this._router.navigate(['/', 'login']);
        });
    }
}
