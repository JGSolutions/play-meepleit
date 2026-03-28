import { ApplicationRef, Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Store } from '@ngxs/store';
import { InitializeAuth } from './shared/data-access/user/user.actions';
import { SwUpdate } from '@angular/service-worker';
import { MatSnackBar } from '@angular/material/snack-bar';
import { filter, first, interval, timeout, catchError, of } from 'rxjs';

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
            console.log('PWA: Service Worker tracking enabled. Current version:', APP_VERSION);
            // Check for updates every 1 minute after app is stable (with 15s timeout safety)
            const appIsStable$ = this._appRef.isStable.pipe(
                filter((isStable) => isStable === true),
                first(),
                timeout(15000), // Proceed even if not "stable" after 15s
                catchError(() => {
                    console.log('PWA: Application stability timeout reached, starting update checks anyway.');
                    return of(true);
                })
            );

            appIsStable$.subscribe(() => {
                console.log('PWA: App became stable or timeout reached. Starting update check sequence.');

                this.performUpdateCheck();

                // Then check every 1 minute
                interval(60 * 1000).subscribe(() => this.performUpdateCheck());
            });

            this._swUpdate.versionUpdates.subscribe((evt) => {
                console.log('PWA: Version update event:', evt.type, evt);
                
                if (evt.type === 'VERSION_READY') {
                    console.log('PWA: New version ready! Showing snackbar.');
                    const snackBarRef = this._snackBar.open(
                        `A new version (v${APP_VERSION}) is available`,
                        'Reload',
                        { duration: 0 } // Important: keep visible until action
                    );

                    // Ensure the UI updates in a zoneless environment
                    this._appRef.tick();

                    snackBarRef.onAction().subscribe(async () => {
                        console.log('PWA: Activating update and reloading...');
                        await this._swUpdate.activateUpdate();
                        window.location.reload();
                    });
                } else if (evt.type === 'VERSION_INSTALLATION_FAILED') {
                    console.error('PWA: Version installation failed:', evt.error);
                }
            });
        } else {
            console.log('PWA: Service Worker tracking is disabled in this environment.');
        }
    }

    private async performUpdateCheck() {
        try {
            console.log('PWA: Checking for update...');
            const updateFound = await this._swUpdate.checkForUpdate();
            console.log(`PWA: Update check complete at ${new Date().toLocaleTimeString()}. Update found: ${updateFound}`);
        } catch (err) {
            console.error('PWA: Service Worker update check failed:', err);
        }
    }
}
