import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { OptionsListContent } from './options-list-content';
import { IOptionsListContent } from './options-list-content.types';
import { IOptionListData } from './option-list.types';
import { MatIconModule } from '@angular/material/icon';
@Component({
    selector: 'app-options-list-dialog',
    templateUrl: 'options-list-dialog.html',
    imports: [MatDialogModule, MatButtonModule, OptionsListContent, MatIconModule],
    styleUrls: ['./options-list-dialog.scss'],
})
export class OptionsListDialog {
    public readonly data = inject<IOptionListData>(MAT_DIALOG_DATA);
    private readonly _dialogRef = inject(MatDialogRef<OptionsListDialog>);

    protected onClose(): void {
        this._dialogRef.close();
    }

    protected onItemSelected(item: IOptionsListContent): void {
        this._dialogRef.close(item);
    }

    protected onAdd(): void {
        this._dialogRef.close({ action: 'ADD_VARIANT' });
    }
}
