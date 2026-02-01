import { Component, ChangeDetectionStrategy, OnDestroy, signal, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { DateAdapter } from '@angular/material/core';
import { MatCalendar } from '@angular/material/datepicker';
import { MatIconModule } from '@angular/material/icon';
import { Subject } from 'rxjs';
import { startWith, takeUntil } from 'rxjs/operators';

@Component({
    selector: 'app-nav-year-header',
    styleUrl: 'nav-year-header.scss',
    templateUrl: 'nav-year-header.html',
    imports: [MatButtonModule, MatIconModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavYearHeader<D> implements OnDestroy {
    private _calendar = inject<MatCalendar<D>>(MatCalendar);
    private _dateAdapter = inject<DateAdapter<D>>(DateAdapter);
    private _destroyed = new Subject<void>();
    readonly periodLabel = signal('');

    constructor() {
        this._calendar.stateChanges.pipe(
            startWith(null),
            takeUntil(this._destroyed)
        ).subscribe(() => {
            this.periodLabel.set(
                this._dateAdapter.getYearName(this._calendar.activeDate)
            );
        });
    }

    ngOnDestroy() {
        this._destroyed.next();
        this._destroyed.complete();
    }

    previousClicked() {
        this._calendar.activeDate = this._dateAdapter.addCalendarYears(this._calendar.activeDate, -1);
    }

    nextClicked() {
        this._calendar.activeDate = this._dateAdapter.addCalendarYears(this._calendar.activeDate, 1);
    }
}
