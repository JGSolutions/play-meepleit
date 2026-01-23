import { Component, computed, DestroyRef, inject, OnInit, Signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Store } from '@ngxs/store';
import { LogPlay, ResetLogPlayState, SetNotes, SetSelectedDate, SetSelectedOutcome, SetSelectedScore } from '../../data-access/session-play/session-play.actions';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { IOutcome } from '../../../shared/types/plays.types';
import { provideNativeDateAdapter } from '@angular/material/core';
import { ToggleOutcome } from '../../../shared/ui/toggle-outcome/toggle-outcome';
import { SessionPlayState } from '../../data-access/session-play/session-play.state';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NotesReturnService } from '../log-notes/notes.service';
import { DatePicker } from '../../../shared/ui/date-picker/date-picker';
import { ExpansionSelection } from '../../../shared/ui/expansion-selection/expansion-selection';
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
        ToggleOutcome,
        RouterModule,
        DatePicker,
        ExpansionSelection
    ],
})
export class LogScorePage implements OnInit {
    public outcome = IOutcome;
    private _titleService = inject(Title);
    private _destroyRef = inject(DestroyRef);
    private _store = inject(Store);
    private _router = inject(Router);

    private notesReturnService = inject(NotesReturnService);

    public $selectedLogPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    public $expansionsById = this._store.selectSignal(SessionPlayState.expansionsById);

    protected scoreControl = new FormControl<number | null>(null, [
        Validators.min(0),
        Validators.max(999)
    ]);

    protected $expansionList: Signal<string | undefined> = computed(() => {
        const expansions = this.$expansionsById();
        const selectedExp = this.$selectedLogPlay()?.expansionIds;

        return selectedExp?.map((e) => {
            return expansions[e].name;
        }).join(',');
    });

    constructor() {
        this._titleService.setTitle('Log Score');

        this.scoreControl.valueChanges.pipe(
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
}
