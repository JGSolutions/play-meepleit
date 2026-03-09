import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { OptionsListContent } from './options-list-content';
import { IOptionsListContent } from './options-list-content.types';
import { IOptionListData } from './option-list.types';
import { AddVariantDialog } from './add-variant/add-variant-dialog';
import { EVariantSource, EVariantType } from '../../data-access/variants/variant.types';

@Component({
    selector: 'app-options-list-dialog',
    templateUrl: 'options-list-dialog.html',
    imports: [MatDialogModule, MatButtonModule, OptionsListContent],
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
    }
}
