import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { IAlertDialogData } from './alert-dialog.types';

@Component({
    selector: 'app-alert-dialog',
    templateUrl: './alert-dialog.html',
    styleUrl: './alert-dialog.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [MatDialogModule, MatButtonModule],
})
export class AlertDialog {
    readonly dialogRef = inject(MatDialogRef<AlertDialog, boolean>);
    readonly data = inject<IAlertDialogData>(MAT_DIALOG_DATA);

    protected cancel(): void {
        this.dialogRef.close(false);
    }

    protected confirm(): void {
        this.dialogRef.close(true);
    }
}
