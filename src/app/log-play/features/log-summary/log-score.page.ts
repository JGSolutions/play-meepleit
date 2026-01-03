import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Store } from '@ngxs/store';
import { LogPlay, ResetLogPlayState, SetSelectedDate, SetSelectedOutcome } from '../../data-access/log-play/log-play.actions';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IOutcome } from '../../../shared/types/plays.types';
import { MatDatepickerInputEvent, MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { ToggleOutcome } from '../../../shared/ui/toggle-outcome/toggle-outcome';
import { LogPlayState } from '../../data-access/log-play/log-play.state';
import { DatePipe } from '@angular/common';

@Component({
    selector: 'app-log-score',
    templateUrl: './log-score.page.html',
    styleUrls: ['./log-score.page.scss'],
    providers: [provideNativeDateAdapter()],
    imports: [
        MatButtonModule,
        MatToolbarModule,
        MatIconModule,
        ReactiveFormsModule,
        MatDatepickerModule,
        ToggleOutcome,
        DatePipe
    ],
})
export class LogScorePage {
    public outcome = IOutcome;
    private _titleService = inject(Title);
    private _store = inject(Store);
    private _router = inject(Router);

    public $selectedLogPlay = this._store.selectSignal(LogPlayState.selectedLogPlay);

    scoreControl = new FormControl('', [
        Validators.min(0),
        Validators.max(999)
    ]);

    constructor() {
        this._titleService.setTitle('Log Score');
    }

    protected toggleOutcome(evt: IOutcome) {
        this._store.dispatch(new SetSelectedOutcome(evt));
    }

    protected handleLogPlay() {
        this._store.dispatch(new LogPlay()).subscribe(() => {
            this._store.dispatch(new ResetLogPlayState());
            this._router.navigate(['/', 'plays']);
        })
    }

    protected addEvent(event: MatDatepickerInputEvent<Date>) {
        this._store.dispatch(new SetSelectedDate(event.value as Date));
    }

    protected onBackClickHandler() {
        window.history.back();
    }
}
