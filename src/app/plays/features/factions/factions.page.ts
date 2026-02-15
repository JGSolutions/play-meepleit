import { Component, DestroyRef, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { NotesReturnService } from '../../../log-play/features/log-notes/notes.service';
import { NotesPageConfig } from '../../../log-play/features/log-notes/notes.types';
import { Store } from '@ngxs/store';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FetchVariants } from '../../../shared/data-access/variants/variant.actions';

@Component({
    selector: 'app-factions',
    templateUrl: './factions.page.html',
    styleUrls: ['./factions.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule,
        MatIconModule,
        RouterModule
    ]
})
export class FactionsPage {
    private router = inject(Router);
    private notesReturnService = inject(NotesReturnService);
    private _destroyRef = inject(DestroyRef);
    private _route = inject(ActivatedRoute);
    private _store = inject(Store);

    private _returnUrl: string;
    private _navigationState: NotesPageConfig | null = null;

    constructor() {
        this._navigationState = history.state;

        this._returnUrl = this._navigationState?.returnUrl || '';

        this._route.paramMap
            .pipe(takeUntilDestroyed(this._destroyRef))
            .subscribe((params) => {
                const gameId = params.get('gameId');

                if (gameId) {
                    this._store.dispatch([
                        new FetchVariants(gameId)
                    ]);
                }
            });
    }

    protected onBackHandler() {
        this.router.navigate([this._returnUrl], { replaceUrl: true });
    }
}
