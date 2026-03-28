import { ApplicationRef, Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Store } from '@ngxs/store';
import { InitializeAuth } from './shared/data-access/user/user.actions';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { MatSnackBar } from '@angular/material/snack-bar';
import { concat, filter, first, interval } from 'rxjs';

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
    private _appRef = inject(ApplicationRef);

    ngOnInit() {
        this._store.dispatch(new InitializeAuth());

        if (this._swUpdate.isEnabled) {
            // Check for updates every 1 minute after app is stable
            const appIsStable$ = this._appRef.isStable.pipe(
                filter((isStable) => isStable === true),
                first()
            );
            const everyOneMinute$ = interval(60 * 1000);
            const everyOneMinuteOnceAppIsStable$ = concat(appIsStable$, everyOneMinute$);

            everyOneMinuteOnceAppIsStable$.subscribe(async () => {
                try {
                    await this._swUpdate.checkForUpdate();
                } catch (err) {
                    console.error('Service Worker check for update failed:', err);
                }
            });

            this._swUpdate.versionUpdates
                .pipe(filter((evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY'))
                .subscribe(async () => {
                    const snackBarRef = this._snackBar.open(
                        `A new version (v${APP_VERSION}) is available`,
                        'Reload',
                        { duration: 0 } // Important: keep visible until action
                    );
                    snackBarRef.onAction().subscribe(async () => {
                        await this._swUpdate.activateUpdate();
                        window.location.reload();
                    });
                });
        }
    }
}
