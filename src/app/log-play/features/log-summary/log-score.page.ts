import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Store } from '@ngxs/store';
import { LogPlay, ResetLogPlayState, SetNotes, SetSelectedDate, SetSelectedOutcome, SetSelectedScore } from '../../data-access/session-play/session-play.actions';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { IOutcome } from '../../../shared/types/plays.types';
import { ToggleOutcome } from '../../../shared/ui/toggle-outcome/toggle-outcome';
import { SessionPlayState } from '../../data-access/session-play/session-play.state';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NotesReturnService } from '../log-notes/notes.service';
import { DatePicker } from '../../../shared/ui/date-picker/date-picker';
import { ExpansionSelection } from '../../../shared/ui/expansion-selection/expansion-selection';
import { FieldButton } from '../../../shared/ui/field-button/field-button';
import { ScoreInput } from '../../../shared/ui/score-input/score-input';
import { filter } from 'rxjs';
import { MatChipListboxChange, MatChipsModule } from '@angular/material/chips';
import { IScoringType } from '../../../shared/types/board-game.types';
import { PlayerItem } from '../../../shared/ui/player-item/player-item';
@Component({
    selector: 'app-log-score',
    templateUrl: './log-score.page.html',
    styleUrls: ['./log-score.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule,
        MatIconModule,
        MatChipsModule,
        ReactiveFormsModule,
        ToggleOutcome,
        RouterModule,
        DatePicker,
        ExpansionSelection,
        FieldButton,
        ScoreInput,
        PlayerItem
    ],
})
export class LogScorePage implements OnInit {
    private _titleService = inject(Title);
    private _destroyRef = inject(DestroyRef);
    private _store = inject(Store);
    private _router = inject(Router);
    private notesReturnService = inject(NotesReturnService);

    public outcome = IOutcome;
    public scoringType = IScoringType;
    public $selectedLogPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    public $expansionsList = this._store.selectSignal(SessionPlayState.expansionsList);

    protected scoreControl = new FormControl<number | null>(null, [
        Validators.min(0),
        Validators.max(999)
    ]);

    constructor() {
        this._titleService.setTitle('Log Score');

        this.scoreControl.valueChanges.pipe(
            filter((value) => value !== null),
            takeUntilDestroyed(this._destroyRef)
        ).subscribe((value) => {
            this._store.dispatch(new SetSelectedScore(value as number));
        });
    }

    ngOnInit(): void {
        const notes = this.notesReturnService.getNotes();

        if (notes !== null) {
            this._store.dispatch(new SetNotes(notes));
        }

        this.scoreControl.setValue(this.$selectedLogPlay()?.score || null);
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

    protected addDateEvent(event: Date) {
        this._store.dispatch(new SetSelectedDate(event as Date));
    }

    protected onBackClickHandler() {
        window.history.back();
    }

    protected navigateToNotes() {
        this._router.navigate(['/', 'log-play', 'notes'], {
            state: {
                initialValue: this.$selectedLogPlay()?.notes,
                returnUrl: '/log-play/summary',
            },
            replaceUrl: true
        });
    }

    protected toggleCoop(event: MatChipListboxChange) {
        console.log(event);
        // this._store.dispatch(new SetSelectedCoop(event.value));
    }
}
