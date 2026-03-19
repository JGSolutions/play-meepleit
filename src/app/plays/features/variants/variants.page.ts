import { Component, inject, effect, DestroyRef, Signal, computed } from '@angular/core';
import { injectNavigationState } from '../../../shared/utils/navigation.utils';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { NotesPageConfig } from '../../../log-play/features/log-notes/notes.types';
import { Store } from '@ngxs/store';
import { toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AddVariant, EditVariant, FetchVariantsForGame } from '../../../shared/data-access/variants/variant.actions';
import { GameFeatureList } from '../../../shared/ui/game-feature-list/game-feature-list';
import { map } from 'rxjs';
import { SessionPlayState } from '../../../log-play/data-access/session-play/session-play.state';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ManageGameFeaturesDialog } from '../../../shared/ui/manage-game-features-dialog/manage-game-features-dialog';
import { IManageGameFeaturesDialogResult } from '../../../shared/ui/manage-game-features-dialog/manage-game-features-dialog.types';
import { VariantState } from '../../../shared/data-access/variants/variant.state';
import { IVariant, EVariantType, EVariantSource } from '../../../shared/data-access/variants/variant.types';
import { FetchBoardGame } from '../../../shared/data-access/board-game/board-game.actions';
import { BoardGameState } from '../../../shared/data-access/board-game/board-game.state';
import { IVariantItem } from '../../../shared/ui/game-feature-item/variant-item.types';

@Component({
    selector: 'app-variants',
    templateUrl: './variants.page.html',
    styleUrls: ['./variants.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule,
        MatIconModule,
        RouterModule,
        GameFeatureList
    ]
})
export class VariantsPage {
    private router = inject(Router);
    private _route = inject(ActivatedRoute);
    private _store = inject(Store);
    private _dialog = inject(MatDialog);
    private _destroyRef = inject(DestroyRef);

    protected $sessionPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    protected dialogRef!: MatDialogRef<ManageGameFeaturesDialog, IManageGameFeaturesDialogResult>;
    protected $getVariantsForGame = this._store.selectSignal(VariantState.getVariantsForGame);
    protected $boardGame = this._store.selectSignal(BoardGameState.selectors.boardGameById);
    protected variantType = EVariantType;
    protected variantSource = EVariantSource;
    protected $variants: Signal<IVariant[]> = computed(() => {
        const params = this.routeParams();
        return this.$getVariantsForGame()(
            params?.gameId as string,
            this.initialValue.type,
            this.initialValue.source) || [];
    });

    protected $headerTitle: Signal<string> = computed(() => {
        switch (this.initialValue.type) {
            case EVariantType.FACTION:
                return 'Factions';
            case EVariantType.MODULE:
                return 'Expansions';
            default:
                return '';
        }
    });

    // Create a signal for gameId from the route parameters
    protected routeParams = toSignal(
        this._route.paramMap.pipe(
            map(params => {
                const gameId = params.get('gameId');
                const playId = params.get('id');

                return { gameId, playId }
            })
        )
    );

    private _returnUrl: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    protected initialValue: any;
    private _navigationState: NotesPageConfig | null = null;

    constructor() {
        this._navigationState = injectNavigationState<NotesPageConfig>();

        this._returnUrl = this._navigationState?.returnUrl || '';
        this.initialValue = this._navigationState?.initialValue;

        effect(() => {
            const params = this.routeParams();
            if (params?.gameId) {
                this._store.dispatch([
                    new FetchVariantsForGame(params.gameId),
                    new FetchBoardGame(params.gameId)
                ]);
            }
        });
    }

    protected onBackHandler() {
        this.router.navigate([this._returnUrl], {
            state: { returnUrl: this._navigationState?.previousReturnUrl },
            replaceUrl: true
        });
    }

    protected handleAdd() {
        this._openManageFeatureDialog('add');
    }

    protected handleEdit(evt: IVariantItem): void {
        this._openManageFeatureDialog('edit', {
            name: evt.name,
            variantId: evt.variantId
        });
    }

    // protected onItemClickHandler(name: string) {
    //     this.router.navigate([this._returnUrl], {
    //         state: { returnUrl: this._navigationState?.previousReturnUrl },
    //         replaceUrl: true
    //     });
    // }

    private _openManageFeatureDialog(
        mode: 'add' | 'edit',
        options?: IVariantItem
    ) {
        const gameId = this.routeParams()?.gameId as string;
        const isEdit = mode === 'edit';
        const boardGame = this.$boardGame()[gameId];

        this.dialogRef = this._dialog.open(ManageGameFeaturesDialog, {
            width: '375px',
            disableClose: true,
            data: {
                title: isEdit ? options?.name : boardGame?.gameName,
                variantId: isEdit ? options?.variantId as string : '',
                inputLabel: 'Variant Name',
                value: isEdit ? options?.name : '',
                inputPlaceholder: 'Enter name',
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
                this._store.dispatch(new EditVariant(
                    gameId,
                    result.variantId,
                    result.variantName
                ));
            } else {
                if (result.variantName) {
                    this._store.dispatch(new AddVariant(
                        gameId,
                        result.variantName,
                        this.initialValue.type as EVariantType,
                        this.initialValue.source as EVariantSource
                    ));
                }
            }
        });
    }
}
