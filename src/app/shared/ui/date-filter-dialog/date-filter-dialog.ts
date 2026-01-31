import {Component, Inject, inject} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatListModule } from '@angular/material/list';
import { EDateFilter } from '../../../profile/data-access/profile/profile.types';
import { MatButtonModule } from '@angular/material/button';

@Component({
    selector: 'app-date-filter-dialog',
    styleUrl: 'date-filter-dialog.scss',
    templateUrl: 'date-filter-dialog.html',
    imports: [MatDialogModule, MatListModule, MatButtonModule]
})
export class DateFilterDialog {
    readonly dialogRef = inject(MatDialogRef<DateFilterDialog>);

    protected options = [
        { label: 'Last 7 Days', value: EDateFilter.SEVEN_DAYS },
        { label: 'Last 14 Days', value: EDateFilter.FOURTEEN_DAYS },
        { label: 'Last 28 Days', value: EDateFilter.TWENTY_EIGHT_DAYS },
        { label: 'Last Month', value: EDateFilter.LAST_MONTH },
        { label: 'Custom', value: EDateFilter.MONTH },
    ];

    protected selectedFilter: EDateFilter | null = null;

    // eslint-disable-next-line @angular-eslint/prefer-inject
    constructor(@Inject(MAT_DIALOG_DATA) public data: { label: string }) { }

    protected apply() {
        this.dialogRef.close(this.selectedFilter);
    }

    protected cancel() {
        this.dialogRef.close();
    }
}
