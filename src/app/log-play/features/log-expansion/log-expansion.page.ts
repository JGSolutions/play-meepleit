import { Component, computed, inject, OnDestroy, Signal } from '@angular/core';
import { injectNavigationState } from '../../../shared/utils/navigation.utils';
import { NotesPageConfig } from '../log-notes/notes.types';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { SessionPlayState } from '../../data-access/session-play/session-play.state';
import { RemoveSelectedExpansion, ResetSearchResults, SetSessionPlayByProperty } from '../../data-access/session-play/session-play.actions';
import { Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { LoadingDialog } from '../../../shared/ui/loading-dialog/loading-dialog';
import { MatChipsModule} from '@angular/material/chips';
import { FetchExpansionByIds } from '../../../shared/data-access/expansion/expansion.actions';
import { registerFetchExpansionsEffect } from '../../../shared/utils/expansion.utils';
import { OptionsListContent } from '../../../shared/ui/options-list/options-list-content';
import { VariantState } from '../../../shared/data-access/variants/variant.state';
import { IOptionsListContent } from '../../../shared/ui/options-list/options-list-content.types';
import { AddVariant } from '../../../shared/data-access/variants/variant.actions';
import { EVariantSource, EVariantType } from '../../../shared/data-access/variants/variant.types';
import { AddVariantDialog } from '../../../shared/ui/options-list/add-variant/add-variant-dialog';

@Component({
    selector: 'app-log-expansion',
    templateUrl: './log-expansion.page.html',
    styleUrls: ['./log-expansion.page.scss'],
    imports: [
    MatButtonModule,
    MatIconModule,
    OptionsListContent,
    MatToolbarModule,
    MatChipsModule
]
})
export class LogExpansionPage implements OnDestroy {
    private _store = inject(Store);
    private _router = inject(Router);
    private _titleService = inject(Title);
    private _dialog = inject(MatDialog);
    private _navigationState: NotesPageConfig | null = null;
    private _returnUrl: string;

    protected $selectedLogPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    protected $selectedExpansionList = this._store.selectSignal(SessionPlayState.selectedExpansionList);
    protected $getVariantsForGame = this._store.selectSignal(VariantState.getVariantsForGame);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    protected dialogRef!: MatDialogRef<LoadingDialog, any>;
    protected dialogRefAddVariant!: MatDialogRef<AddVariantDialog, string>;

    protected $list: Signal<IOptionsListContent[]> = computed(() => {
        const gameId = this.$selectedLogPlay()!.gameId!;
        const expansions = this.$getVariantsForGame()(gameId);

        return expansions?.map((v) => ({ id: v.docId ?? v.name, name: v.name })) ?? [];
    });

    constructor() {
        this._titleService.setTitle('Select Expansion');
        this._navigationState = injectNavigationState<NotesPageConfig>();
        this._returnUrl = this._navigationState?.returnUrl || '/log-play/search';

        registerFetchExpansionsEffect(computed(() => this.$selectedLogPlay()?.expansionIds));
    }

    ngOnDestroy(): void {
        this._store.dispatch(new ResetSearchResults());
    }

    protected handleSkip(): void {
        this._navigateToStep();
    }

    protected handleItem(gameId: string): void {
        this._openDialog('200ms', '200ms');

        this._store.dispatch([
            new SetSessionPlayByProperty(this.$selectedLogPlay()?.id || '', [gameId], 'expansionIds'),
            new FetchExpansionByIds([gameId])
        ]).subscribe(() => {
            if (this.dialogRef) {
                this.dialogRef.close();
            }

            this._navigateToStep();
        });
    }

    protected onBackHandler() {
        this._router.navigate([this._returnUrl], {
            state: { returnUrl: this._navigationState?.previousReturnUrl },
            replaceUrl: true
        });
    }

    private _navigateToStep(step = 'summary') {
        const state = {
            returnUrl: '/log-play/expansion',
            previousReturnUrl: this._navigationState?.returnUrl
        };

        switch (step) {
            case 'faction':
                this._router.navigate(['/', 'log-play', 'faction'], { state });
                break;
            case 'scenario':
                this._router.navigate(['/', 'log-play', 'scenario'], { state });
                break;
            default:
                this._router.navigate(['/', 'log-play', 'summary'], { state });
        }
    }

    private _openDialog(enterAnimationDuration: string, exitAnimationDuration: string) {
        this.dialogRef = this._dialog.open(LoadingDialog, {
            width: '375px',
            disableClose: true,
            data: { label: 'Fetching game data...' },
            enterAnimationDuration,
            exitAnimationDuration,
        });
    }

    protected removeSelectedExpansion(id: string) {
        this._store.dispatch(new RemoveSelectedExpansion(id));
    }

    protected onAddExpansion(): void {
        this.dialogRefAddVariant = this._dialog.open(AddVariantDialog, {
            width: '95vw',
            maxWidth: '500px',
            data: {
                type: EVariantType.MODULE,
                source: EVariantSource.EXPANSION,
                title: 'Add Expansion'
            }
        });

        this.dialogRefAddVariant.afterClosed().subscribe(result => {
            if (result) {
                this._store.dispatch(new AddVariant(
                    this.$selectedLogPlay()?.gameId || '',
                    result,
                    EVariantType.MODULE,
                    EVariantSource.EXPANSION
                ));
            }
        });
    }
}
