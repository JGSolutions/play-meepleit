import {Component, inject} from '@angular/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';


@Component({
    selector: 'app-loading-dialog',
    styleUrl: 'loading-dialog.scss',
    templateUrl: 'loading-dialog.html',
    imports: [MatDialogModule, MatProgressBarModule]
})
export class LoadingDialog {
    readonly dialogRef = inject(MatDialogRef<LoadingDialog>);
}
