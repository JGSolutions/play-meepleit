import { ApplicationRef, Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Store } from '@ngxs/store';
import { InitializeAuth } from './shared/data-access/user/user.actions';
import { SwUpdate } from '@angular/service-worker';
import { MatSnackBar } from '@angular/material/snack-bar';
import { interval } from 'rxjs';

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
            console.log('PWA: Update tracking enabled.');
            // Simple check every 1 minute
            interval(60 * 1000).subscribe(async () => {
                const res = await this._swUpdate.checkForUpdate();
                console.log('PWA: Checking for updates...', res);
            });

            this._swUpdate.versionUpdates.subscribe((evt) => {
                console.log('PWA: Version update available', evt);
                if (evt.type === 'VERSION_READY') {
                    const snackBarRef = this._snackBar.open(
                        `A new version is available`,
                        'Reload',
                        { duration: 0 }
                    );

                    // Essential for snackbar visibility in zoneless mode
                    this._appRef.tick();

                    snackBarRef.onAction().subscribe(async () => {
                        await this._swUpdate.activateUpdate();
                        window.location.reload();
                    });
                }
            });
        }
    }
}
