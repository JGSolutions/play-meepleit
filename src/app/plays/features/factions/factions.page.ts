import { Component, inject, effect, DestroyRef } from '@angular/core';
import { injectNavigationState } from '../../../shared/utils/navigation.utils';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { NotesPageConfig } from '../../../log-play/features/log-notes/notes.types';
import { Store } from '@ngxs/store';
import { toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AddFaction, EditFaction } from '../../../shared/data-access/variants/variant.actions';
import { GameFeatureList } from '../../../shared/ui/game-feature-list/game-feature-list';
import { map } from 'rxjs';
import { FetchPlay, SetSessionPlayByProperty } from '../../../log-play/data-access/session-play/session-play.actions';
import { SessionPlayState } from '../../../log-play/data-access/session-play/session-play.state';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ManageGameFeaturesDialog } from '../../../shared/ui/manage-game-features-dialog/manage-game-features-dialog';
import { IManageGameFeaturesDialogResult } from '../../../shared/ui/manage-game-features-dialog/manage-game-features-dialog.types';
import { FetchExpansionsForGame } from '../../../shared/data-access/expansion/expansion.actions';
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
    private _route = inject(ActivatedRoute);
    private _store = inject(Store);
    private _dialog = inject(MatDialog);
    private _destroyRef = inject(DestroyRef);

    protected $sessionPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    protected dialogRef!: MatDialogRef<ManageGameFeaturesDialog, IManageGameFeaturesDialogResult>;
    protected $expansionFactions = this._store.selectSignal(SessionPlayState.expansionFactions);
    protected $factions = this._store.selectSignal(SessionPlayState.baseGameFactions);
    protected $expansionsById = this._store.selectSignal(SessionPlayState.expansionsForGameById);

    // Create a signal for gameId from the route parameters
    private _routeParams = toSignal(
        this._route.paramMap.pipe(
            map(params => {
                const gameId = params.get('gameId');
                const playId = params.get('id');

                return { gameId, playId }
            })
        )
    );

    private _returnUrl: string;
    private _navigationState: NotesPageConfig | null = null;

    constructor() {
        this._navigationState = injectNavigationState<NotesPageConfig>();
        this._returnUrl = this._navigationState?.returnUrl || '';

        effect(() => {
            const params = this._routeParams();
            if (params?.gameId) {
                this._store.dispatch([
                    // new FetchVariants(params.gameId),
                    new FetchPlay(params.playId as string),
                    new FetchExpansionsForGame(params.gameId),
                ]);
            }
        });

        // effect(() => {
        //     const play = this.$sessionPlay();

        //     play?.expansionIds?.forEach((id) => {
        //         this._store.dispatch(new FetchVariants(id));
        //     });
        // });
    }

    protected onBackHandler() {
        this.router.navigate([this._returnUrl], {
            state: { returnUrl: this._navigationState?.previousReturnUrl },
            replaceUrl: true
        });
    }

    protected handleAddNewFaction(gameId: string, gameName: string) {
        this._openManageFeatureDialog('add', { gameId, name: gameName });
    }

    protected handleEditFaction(name: string, game: string, id: string): void {
        this._openManageFeatureDialog('edit', { name, game, id });
    }

    protected onItemClickHandler(name: string) {
        this._store.dispatch(new SetSessionPlayByProperty(
            this.$sessionPlay()?.id as string,
            name,
            'faction'
        )).pipe(
            takeUntilDestroyed(this._destroyRef)
        ).subscribe(() => {
            this.router.navigate([this._returnUrl], {
                state: { returnUrl: this._navigationState?.previousReturnUrl },
                replaceUrl: true
            });
        });
    }

    private _openManageFeatureDialog(
        mode: 'add' | 'edit',
        options: { gameId?: string; name: string; game?: string; id?: string }
    ) {
        const isEdit = mode === 'edit';
        this.dialogRef = this._dialog.open(ManageGameFeaturesDialog, {
            width: '375px',
            disableClose: true,
            data: {
                title: isEdit ? options.game : options.name,
                gameId: isEdit ? options.id : options.gameId,
                inputLabel: 'Faction Name',
                value: isEdit ? options.name : '',
                inputPlaceholder: 'Enter faction name',
                applyButtonText: isEdit ? 'Edit' : 'Add',
                cancelButtonText: 'Cancel'
            },
            enterAnimationDuration: '300ms',
            exitAnimationDuration: '300ms',
            backdropClass: 'mat-dialog-dark-backdrop'
        });

        this.dialogRef.afterClosed().pipe(
            takeUntilDestroyed(this._destroyRef)
        ).subscribe(result => {
            if (!result) return;

            if (isEdit) {
                if (result.gameId && result.featureName && result.oldFeatureName) {
                    this._store.dispatch(new EditFaction(result.gameId, result.oldFeatureName, result.featureName, 'factions'));
                }
            } else {
                if (result.gameId && result.featureName) {
                    this._store.dispatch(new AddFaction(result.gameId, result.featureName, 'factions'));
                }
            }
        });
    }
}
