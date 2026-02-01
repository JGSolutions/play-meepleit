import { Component, ChangeDetectionStrategy, signal, inject, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { DateAdapter } from '@angular/material/core';
import { MatCalendar } from '@angular/material/datepicker';
import { MatIconModule } from '@angular/material/icon';
import { startWith } from 'rxjs/operators';

@Component({
    selector: 'app-nav-year-header',
    styleUrl: 'nav-year-header.scss',
    templateUrl: 'nav-year-header.html',
    imports: [MatButtonModule, MatIconModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavYearHeader<D> {
    private _calendar = inject<MatCalendar<D>>(MatCalendar);
    private _dateAdapter = inject<DateAdapter<D>>(DateAdapter);
    private _destroyRef = inject(DestroyRef);

    readonly periodLabel = signal('');

    constructor() {
        this._calendar.stateChanges.pipe(
            startWith(null),
            takeUntilDestroyed(this._destroyRef)
        ).subscribe(() => {
            this.periodLabel.set(
                this._dateAdapter.getYearName(this._calendar.activeDate)
            );
        });
    }

    previousClicked() {
        this._calendar.activeDate = this._dateAdapter.addCalendarYears(this._calendar.activeDate, -1);
    }

    nextClicked() {
        this._calendar.activeDate = this._dateAdapter.addCalendarYears(this._calendar.activeDate, 1);
    }
}
