import { Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { SignOut } from '../../../shared/data-access/user/user.actions';

@Component({
    selector: 'app-play-expansions',
    templateUrl: './play-expansions.page.html',
    styleUrls: ['./play-expansions.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule
    ]
})
export class PlayExpansionsPage implements OnInit {
    private _store = inject(Store);
    private titleService = inject(Title);
    private _router = inject(Router);

    ngOnInit() {
        this.titleService.setTitle('Play Expansions');
    }

    protected onSignOut() {
        this._store.dispatch(new SignOut()).subscribe(() => {
            this._router.navigate(['/', 'login'])
        });
    }
}
