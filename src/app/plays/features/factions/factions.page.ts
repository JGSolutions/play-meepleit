import { Component, inject, computed } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { NotesReturnService } from '../../../log-play/features/log-notes/notes.service';
import { NotesPageConfig } from '../../../log-play/features/log-notes/notes.types';
import { Store } from '@ngxs/store';
import { toSignal } from '@angular/core/rxjs-interop';
import { FetchVariants } from '../../../shared/data-access/variants/variant.actions';
import { VariantState } from '../../../shared/data-access/variants/variant.state';
import { GameFeatureList } from '../../../shared/ui/game-feature-list/game-feature-list';
import { map, tap } from 'rxjs';
import { FetchPlay } from '../../../log-play/data-access/session-play/session-play.actions';
import { SessionPlayState } from '../../../log-play/data-access/session-play/session-play.state';

@Component({
    selector: 'app-factions',
    templateUrl: './factions.page.html',
    styleUrls: ['./factions.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule,
        MatIconModule,
        RouterModule,
        GameFeatureList
    ]
})
export class FactionsPage {
    private router = inject(Router);
    private notesReturnService = inject(NotesReturnService);
    private _route = inject(ActivatedRoute);
    private _store = inject(Store);

    private _factionsSelector = this._store.selectSignal(VariantState.getFactions);
    protected $sessionPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);

    // Create a signal for gameId from the route parameters
    private _routeParams = toSignal(
        this._route.paramMap.pipe(
            map(params => {
                const gameId = params.get('gameId');
                const id = params.get('id');

                return { gameId, id }
            }),
            tap(({ gameId, id }) => {
                if (gameId) {
                    this._store.dispatch([
                        new FetchVariants(gameId),
                        new FetchPlay(id as string)
                    ]);
                }
            })
        )
    );

    // Compute the factions based on the selector and the gameId
    protected $factions = computed(() => {
        const gameId = this._routeParams();
        const selector = this._factionsSelector();
        if (!gameId || !selector) return [];
        return selector(gameId.gameId!) ?? [];
    });

    private _returnUrl: string;
    private _navigationState: NotesPageConfig | null = null;

    constructor() {
        this._navigationState = history.state;

        this._returnUrl = this._navigationState?.returnUrl || '';
    }

    protected onBackHandler() {
        this.router.navigate([this._returnUrl], { replaceUrl: true });
    }

    protected handleAddNewFaction(gameId: string, gameName: string) {
        console.log(gameId, gameName);
        // this.notesReturnService.setReturnUrl(this._returnUrl);
        // this.router.navigate(['/', 'log-play', 'add-faction', gameId, gameName]);
    }
}
