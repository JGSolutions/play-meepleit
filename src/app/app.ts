import { ApplicationRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Store } from '@ngxs/store';
import { InitializeAuth } from './shared/data-access/user/user.actions';
import { SwUpdate } from '@angular/service-worker';
import { MatSnackBar } from '@angular/material/snack-bar';
import { interval, take } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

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
    private destroyRef = inject(DestroyRef);

    ngOnInit() {
        this._store.dispatch(new InitializeAuth());

        if (this._swUpdate.isEnabled) {
            console.log('PWA: Update tracking enabled.');

            // Periodic check — auto-cleans up on destroy
            interval(60 * 1000)
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe(async () => {
                    const hasUpdate = await this._swUpdate.checkForUpdate();
                    console.log('PWA: Update check result:', hasUpdate);
                });

            this._swUpdate.versionUpdates
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe((evt) => {
                    console.log('PWA: Version event', evt.type);

                    if (evt.type === 'VERSION_READY') {
                        const snackBarRef = this._snackBar.open(
                            'A new version is available',
                            'Reload',
                            { duration: 0 }
                        );

                        this._appRef.tick();

                        snackBarRef.onAction()
                            .pipe(take(1)) // guard against double-trigger
                            .subscribe(async () => {
                                await this._swUpdate.activateUpdate();
                                window.location.reload();
                            });
                    }

                    if (evt.type === 'VERSION_INSTALLATION_FAILED') {
                        console.error('PWA: Update installation failed', evt);
                    }
                });
        }
    }
}
