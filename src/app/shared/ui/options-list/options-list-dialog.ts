import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { OptionsListContent } from './options-list-content';
import { IOptionsListContent } from './options-list-content.types';

@Component({
    selector: 'app-options-list-dialog',
    templateUrl: 'options-list-dialog.html',
    imports: [MatDialogModule, MatButtonModule, OptionsListContent],
})
export class OptionsListDialog {
    public readonly data = inject<{ list: IOptionsListContent[], title: string }>(MAT_DIALOG_DATA);
    
    private _dialogRef = inject(MatDialogRef<OptionsListDialog>);

    protected onClose(): void {
        this._dialogRef.close();
    }

    protected onItemSelected(item: IOptionsListContent): void {
        this._dialogRef.close(item);
    }
}
