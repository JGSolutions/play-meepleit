import { Component, inject } from '@angular/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { OptionsListContent } from './options-list-content';

@Component({
    selector: 'app-options-list-dialog',
    standalone: true,
    templateUrl: 'options-list-dialog.html',
    imports: [MatDialogModule, MatButtonModule, OptionsListContent],
})
export class OptionsListDialog {
    private _dialogRef = inject(MatDialogRef<OptionsListDialog>);

    protected onClose(): void {
        this._dialogRef.close();
    }
}
