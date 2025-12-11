import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { SignOut } from '../../../shared/data-access/user/user.actions';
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
    private _store = inject(Store);
    private titleService = inject(Title);
    private _router = inject(Router);

    ngOnInit() {
        this.titleService.setTitle('Add Play Log');
    }

    protected onSignOut() {
        this._store.dispatch(new SignOut()).subscribe(() => {
            this._router.navigate(['/', 'login'])
        });
    }
}
