import {Component, Inject, inject, ChangeDetectionStrategy} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';

@Component({
    selector: 'app-loading-dialog',
    styleUrl: 'loading-dialog.scss',
    templateUrl: 'loading-dialog.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [MatDialogModule, MatProgressBarModule]
})
export class LoadingDialog {
    readonly dialogRef = inject(MatDialogRef<LoadingDialog>);

    // eslint-disable-next-line @angular-eslint/prefer-inject
    constructor(@Inject(MAT_DIALOG_DATA) public data: { label: string }) { }
}
