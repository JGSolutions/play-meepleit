import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Store } from '@ngxs/store';
import { InitializeAuth } from './shared/data-access/user/user.actions';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { MatSnackBar } from '@angular/material/snack-bar';
import { filter } from 'rxjs';

import { APP_VERSION } from '../environments/app-version';

@Component({
    selector: 'app-root',
    imports: [RouterOutlet],
    templateUrl: './app.html',
    styleUrl: './app.scss'
})
export class App implements OnInit {
    private _store = inject(Store);
    private _swUpdate = inject(SwUpdate);
    private _snackBar = inject(MatSnackBar);

    protected readonly title = signal('play-meepleit');

    ngOnInit() {
        this._store.dispatch(new InitializeAuth());

        if (this._swUpdate.isEnabled) {
            this._swUpdate.versionUpdates
                .pipe(filter((evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY'))
                .subscribe(() => {
                    const snackBarRef = this._snackBar.open(
                        `A new version (v${APP_VERSION}) is available`,
                        'Reload'
                    );
                    snackBarRef.onAction().subscribe(() => {
                        window.location.reload();
                    });
                });
        }
    }
}
