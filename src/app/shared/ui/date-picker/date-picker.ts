import { DatePipe } from '@angular/common';
import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { Timestamp } from '@angular/fire/firestore';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerInputEvent, MatDatepickerModule } from '@angular/material/datepicker';
import { MatIconModule } from '@angular/material/icon';
import { Skeleton } from '../skeleton/skeleton';

@Component({
    selector: 'app-date-picker',
    templateUrl: './date-picker.html',
    styleUrls: ['./date-picker.scss'],
    imports: [
        MatIconModule,
        MatDatepickerModule,
        DatePipe,
        Skeleton
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [provideNativeDateAdapter()],
})
export class DatePicker {
    public date = input<Timestamp>();
    public isLoading = input<boolean>(false);

    public handleDateChange = output<Date>();

    protected handleDateChangeHandler(event: MatDatepickerInputEvent<Date>) {
        this.handleDateChange.emit(event.value as Date);
    }
}
