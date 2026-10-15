import { Component, inject, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { injectNavigationState } from '../../../shared/utils/navigation.utils';
import { NotesPageConfig } from '../log-notes/notes.types';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { SessionPlayState } from '../../data-access/session-play/session-play.state';
import { RemoveVariantComponent, ResetSearchResults, SetVariantComponents } from '../../data-access/session-play/session-play.actions';
import { Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { LoadingDialog } from '../../../shared/ui/loading-dialog/loading-dialog';
import { MatChipsModule} from '@angular/material/chips';
import { AddVariant, FetchExpansionsForGameFromBgg } from '../../../shared/data-access/variants/variant.actions';
import { EVariantSource, EVariantType } from '../../../shared/data-access/variants/variant.types';
import { VariantList } from '../../../shared/ui/options-list/variant-list/variant-list';
import { FieldInputDialog } from '../../../shared/ui/field-input-dialog/field-input-dialog';
import { IFieldInputDialogResult } from '../../../shared/ui/field-input-dialog/field-input-dialog.types';
import { CollapsibleToolbarDirective } from '../../../shared/directives/collapsible-toolbar.directive';

@Component({
    selector: 'app-log-expansion',
    templateUrl: './log-expansion.page.html',
    styleUrls: ['./log-expansion.page.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
    MatButtonModule,
    MatIconModule,
    VariantList,
    MatToolbarModule,
    MatChipsModule,
    CollapsibleToolbarDirective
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

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    protected dialogRef!: MatDialogRef<LoadingDialog, any>;
    protected dialogRefAddVariant!: MatDialogRef<FieldInputDialog, IFieldInputDialogResult>;

    protected $list = this._store.selectSignal(SessionPlayState.variantExpansionList);
    protected $selectedVariantComponents = this._store.selectSignal(SessionPlayState.resolvedVariantComponents);

    constructor() {
        this._titleService.setTitle('Select Expansion');
        this._navigationState = injectNavigationState<NotesPageConfig>();
        this._returnUrl = this._navigationState?.returnUrl || '/log-play/search';
    }

    ngOnDestroy(): void {
        this._store.dispatch(new ResetSearchResults());
    }

    protected removeSelectedExpansion(evt: string) {
        this._store.dispatch(new RemoveVariantComponent(this.$selectedLogPlay()?.id || '', evt));
    }

    protected handleSkip(): void {
        this._navigateToStep();
    }

    protected handleItem(evt: { id: string; name: string }): void {
        this._openDialog('200ms', '200ms');

        this._store.dispatch(
            new SetVariantComponents(this.$selectedLogPlay()?.id || '', evt.id)
        ).subscribe(() => {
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

    private _navigateToStep() {
        const state = {
            returnUrl: '/log-play/expansion',
            previousReturnUrl: this._navigationState?.returnUrl
        };

        this._router.navigate(['/', 'log-play', 'summary'], { state });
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

    protected onAddExpansion(): void {
        this.dialogRefAddVariant = this._dialog.open(FieldInputDialog, {
            width: '95vw',
            maxWidth: '500px',
            data: {
                title: 'Add Expansion',
                inputLabel: 'Expansion Name',
                inputPlaceholder: 'Enter name',
                applyButtonText: 'Add',
                cancelButtonText: 'Cancel'
            },
        });

        this.dialogRefAddVariant.afterClosed().subscribe(result => {
            if (result) {
                this._store.dispatch(new AddVariant(
                    this.$selectedLogPlay()?.gameId || '',
                    result.value,
                    EVariantType.MODULE,
                    EVariantSource.EXPANSION
                ));
            }
        });
    }

    protected onImportExpansion(): void {
        this._store.dispatch(new FetchExpansionsForGameFromBgg(this.$selectedLogPlay()?.gameId || ''));
    }
}
