import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { OptionsListContent } from './options-list-content';
import { IOptionsListContent } from './options-list-content.types';
import { IOptionListData } from './option-list.types';
import { AddVariantDialog } from './add-variant/add-variant-dialog';
import { EVariantSource, EVariantType } from '../../data-access/variants/variant.types';
import { MatIconModule } from '@angular/material/icon';
import { Store } from '@ngxs/store';
import { AddVariant } from '../../data-access/variants/variant.actions';
@Component({
    selector: 'app-options-list-dialog',
    templateUrl: 'options-list-dialog.html',
    imports: [MatDialogModule, MatButtonModule, OptionsListContent, MatIconModule],
    styles: [
        `
            :host {
                display: flex;
                flex-direction: column;
                height: 100%;
            }
            mat-dialog-content {
                flex: 1 1 0;
                min-height: 0;
                overflow: hidden !important;
                display: flex;
                flex-direction: column;
            }
            app-options-list-content {
                flex: 1 1 0;
                min-height: 0;
                overflow: hidden;
                display: flex;
                flex-direction: column;
            }
        `,
    ],
})
export class OptionsListDialog {
    public readonly data = inject<IOptionListData>(MAT_DIALOG_DATA);
    private readonly _dialog = inject(MatDialog);
    private _dialogRef = inject(MatDialogRef<OptionsListDialog>);
    private readonly _store = inject(Store);

    protected dialogRef!: MatDialogRef<AddVariantDialog, string>;

    protected onClose(): void {
        this._dialogRef.close();
    }

    protected onItemSelected(item: IOptionsListContent): void {
        this._dialogRef.close(item);
    }

    protected onAdd(): void {
        this._dialog.open(AddVariantDialog, {
            data: {
                type: EVariantType.MODULE,
                source: EVariantSource.EXPANSION
            }
        });

        this.dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this._store.dispatch(new AddVariant(
                    this.data.gameId,
                    result,
                    EVariantType.MODULE,
                    EVariantSource.EXPANSION
                ));
            }
        });
    }
}
