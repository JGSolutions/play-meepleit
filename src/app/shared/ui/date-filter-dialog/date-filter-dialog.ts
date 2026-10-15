import {Component, Inject, inject, ChangeDetectionStrategy} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatListModule } from '@angular/material/list';
import { EDateFilter } from '../../../profile/data-access/profile/profile.types';
import { MatButtonModule } from '@angular/material/button';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDatepicker, MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { DateAdapter, MAT_DATE_FORMATS } from '@angular/material/core';
import { CustomDateAdapter, MY_FORMATS } from './custom-date-adapter';
import { IDialogFilter } from './dialog-filter.types';
import { parseMonthFilter } from '../../utils/date.utls';
import { NavYearHeader } from './nav-year-header/nav-year-header';

@Component({
    selector: 'app-date-filter-dialog',
    styleUrl: 'date-filter-dialog.scss',
    templateUrl: 'date-filter-dialog.html',
    imports: [
        MatDialogModule,
        MatListModule,
        MatButtonModule,
        MatDatepickerModule,
        MatFormFieldModule,
        MatInputModule,
        FormsModule,
        ReactiveFormsModule,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        { provide: DateAdapter, useClass: CustomDateAdapter },
        { provide: MAT_DATE_FORMATS, useValue: MY_FORMATS },
    ]
})
export class DateFilterDialog {
    readonly dialogRef = inject(MatDialogRef<DateFilterDialog>);
    readonly yearHeader = NavYearHeader;

    protected options = [
        { label: 'Last 7 Days', value: EDateFilter.SEVEN_DAYS },
        { label: 'Last 14 Days', value: EDateFilter.FOURTEEN_DAYS },
        { label: 'Last 28 Days', value: EDateFilter.TWENTY_EIGHT_DAYS },
        { label: 'Last 3 Months', value: EDateFilter.LAST_3_MONTHS },
        { label: 'Last 6 Months', value: EDateFilter.LAST_6_MONTHS },
        { label: 'Current Month', value: EDateFilter.CURRENT_MONTH },
        { label: 'Custom Month', value: EDateFilter.MONTH },
    ];

    protected selectedFilter: EDateFilter | null = null;
    protected dateControl = new FormControl<Date | null>(null);

    // Add min/max date restrictions
    protected minDate = new Date(2020, 0, 1);  // January 2020
    protected maxDate = new Date(); // Current date to disable future selection

    protected readonly EDateFilter = EDateFilter;

    // eslint-disable-next-line @angular-eslint/prefer-inject
    constructor(@Inject(MAT_DIALOG_DATA) public data: IDialogFilter) {
        if (data.dateFilter) {
            this.selectedFilter = data.dateFilter;
        }

        if (data.month) {
            const { month, year } = parseMonthFilter(data.month);
            if (month && year) {
                this.dateControl.setValue(new Date(year, month - 1));
            }
        }
    }

    protected setMonthAndYear(normalizedMonthAndYear: Date, datepicker: MatDatepicker<Date>) {
        this.dateControl.setValue(normalizedMonthAndYear);
        datepicker.close();
    }

    protected apply() {
        if (this.selectedFilter === EDateFilter.MONTH) {
            this.dialogRef.close({
                filter: this.selectedFilter,
                month: this.dateControl.value
            });
        } else {
            this.dialogRef.close({
                filter: this.selectedFilter
            });
        }
    }

    protected cancel() {
        this.dialogRef.close();
    }
}
