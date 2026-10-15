import { ApplicationRef, Component, DestroyRef, inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Store } from '@ngxs/store';
import { InitializeAuth } from './shared/data-access/user/user.actions';
import { SwUpdate } from '@angular/service-worker';
import { MatSnackBar } from '@angular/material/snack-bar';
import { filter, fromEvent, interval, take } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'app-root',
    imports: [RouterOutlet],
    templateUrl: './app.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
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
            // ✅ KEEP: periodic check while app is open
            interval(60 * 1000)
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe(async () => {
                    await this._swUpdate.checkForUpdate();
                });

            // ✅ ADD: check immediately on app reopen/refocus
            fromEvent(document, 'visibilitychange')
                .pipe(
                    filter(() => document.visibilityState === 'visible'),
                    takeUntilDestroyed(this.destroyRef)
                )
                .subscribe(async () => {
                    await this._swUpdate.checkForUpdate();
                });

            this._swUpdate.versionUpdates
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe((evt) => {
                    if (evt.type === 'VERSION_READY') {
                        const snackBarRef = this._snackBar.open(
                            'A new version is available',
                            'Reload',
                            { duration: 0 }
                        );

                        this._appRef.tick();

                        snackBarRef.onAction()
                            .pipe(take(1))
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

        // if (this._swUpdate.isEnabled) {
        //     interval(60 * 1000)
        //         .pipe(takeUntilDestroyed(this.destroyRef))
        //         .subscribe(async () => {
        //             await this._swUpdate.checkForUpdate();
        //         });

        //     this._swUpdate.versionUpdates
        //         .pipe(takeUntilDestroyed(this.destroyRef))
        //         .subscribe((evt) => {
        //             if (evt.type === 'VERSION_READY') {
        //                 const snackBarRef = this._snackBar.open(
        //                     'A new version is available',
        //                     'Reload',
        //                     { duration: 0 }
        //                 );

        //                 this._appRef.tick();

        //                 snackBarRef.onAction()
        //                     .pipe(take(1)) // guard against double-trigger
        //                     .subscribe(async () => {
        //                         await this._swUpdate.activateUpdate();
        //                         window.location.reload();
        //                     });
        //             }

        //             if (evt.type === 'VERSION_INSTALLATION_FAILED') {
        //                 console.error('PWA: Update installation failed', evt);
        //             }
        //         });
        // }
    }
}
