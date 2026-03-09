import { Component, inject } from '@angular/core';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetModule, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatListModule } from '@angular/material/list';
import { OptionsListContent } from './options-list-content';
import { IOptionsListContent } from './options-list-content.types';
import { IOptionListData } from './option-list.types';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AddVariantDialog } from './add-variant/add-variant-dialog';
import { Store } from '@ngxs/store';
import { AddVariant } from '../../data-access/variants/variant.actions';

@Component({
    selector: 'app-options-list-sheet',
    templateUrl: 'options-list-sheet.html',
    imports: [MatIconModule, MatButtonModule, MatBottomSheetModule, MatListModule, OptionsListContent],
    styles: [
        `
            :host {
                display: flex;
                flex-direction: column;
                height: 100%;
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
export class OptionsListSheet {
    public readonly data = inject<IOptionListData>(MAT_BOTTOM_SHEET_DATA);
    private readonly _dialog = inject(MatDialog);
    private readonly _store = inject(Store);

    protected dialogRef!: MatDialogRef<AddVariantDialog, string>;

    private _bottomSheetRef =
        inject<MatBottomSheetRef<OptionsListSheet>>(MatBottomSheetRef);

    protected onClose(): void {
        this._bottomSheetRef.dismiss();
    }

    protected onItemSelected(item: IOptionsListContent): void {
        this._bottomSheetRef.dismiss(item);
    }

    protected onAdd(): void {
        this.dialogRef =this._dialog.open(AddVariantDialog, {
            data: {
                type: this.data.type,
                source: this.data.source
            }
        });

        this.dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this._store.dispatch(new AddVariant(
                    this.data.gameId,
                    result,
                    this.data.type,
                    this.data.source
                ));
            }
        });

    }
}
