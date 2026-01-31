import {Component, Inject, inject} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

@Component({
    selector: 'app-date-filter-dialog',
    styleUrl: 'date-filter-dialog.scss',
    templateUrl: 'date-filter-dialog.html',
    imports: [MatDialogModule]
})
export class DateFilterDialog {
    readonly dialogRef = inject(MatDialogRef<DateFilterDialog>);

    // eslint-disable-next-line @angular-eslint/prefer-inject
    constructor(@Inject(MAT_DIALOG_DATA) public data: { label: string }) { }
}
