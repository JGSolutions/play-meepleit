import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { MatButtonToggleChange, MatButtonToggleModule } from '@angular/material/button-toggle';
import { Store } from '@ngxs/store';
import { LogPlay, ResetLogPlayState, SetSelectedOutcome } from '../../data-access/log-play/log-play.actions';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IOutcome } from '../../../shared/types/plays.types';
import { MatDatepickerInputEvent, MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
@Component({
    selector: 'app-log-score',
    templateUrl: './log-score.page.html',
    styleUrls: ['./log-score.page.scss'],
    providers: [provideNativeDateAdapter()],
    imports: [
        MatButtonModule,
        MatToolbarModule,
        MatIconModule,
        MatButtonToggleModule,
        ReactiveFormsModule,
        MatDatepickerModule
    ],
})
export class LogScorePage {
    protected IOutcome = IOutcome;

    private _titleService = inject(Title);
    private _store = inject(Store);
    private _router = inject(Router);

    scoreControl = new FormControl('', [
        Validators.min(0),
        Validators.max(999)
    ]);

    constructor() {
        this._titleService.setTitle('Log Score');
    }

    protected toggleOutcome(evt: MatButtonToggleChange) {
        this._store.dispatch(new SetSelectedOutcome(evt.value));
    }

    protected handleLogPlay() {
        this._store.dispatch(new LogPlay()).subscribe(() => {
            this._store.dispatch(new ResetLogPlayState());
            this._router.navigate(['/', 'plays']);
        })
    }

    protected addEvent(event: MatDatepickerInputEvent<Date>) {
        console.log(event.value);
        // this.events.update(events => [...events, `${type}: ${event.value}`]);
    }

    protected onBackClickHandler() {
        window.history.back();
    }
}
