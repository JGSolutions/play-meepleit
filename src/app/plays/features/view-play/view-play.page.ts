import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { NotesReturnService } from '../../../log-play/features/log-notes/notes.service';
import { ResetLogPlayState, SetSessionPlayByProperty } from '../../../log-play/data-access/session-play/session-play.actions';
import { SessionPlayState } from '../../../log-play/data-access/session-play/session-play.state';
import { IOutcome } from '../../../shared/types/plays.types';
import { ToggleOutcome } from '../../../shared/ui/toggle-outcome/toggle-outcome';
import { ExpansionSelection } from '../../../shared/ui/expansion-selection/expansion-selection';
import { DatePicker } from '../../../shared/ui/date-picker/date-picker';
import { Timestamp } from '@angular/fire/firestore';
import { FieldButton } from '../../../shared/ui/field-button/field-button';
import { MatChipListboxChange, MatChipsModule } from '@angular/material/chips';
import { IScoringType } from '../../../shared/types/board-game.types';

@Component({
    selector: 'app-view-play',
    templateUrl: './view-play.page.html',
    styleUrls: ['./view-play.page.scss'],
    imports: [
    MatButtonModule,
    MatToolbarModule,
    MatIconModule,
    RouterLink,
    ExpansionSelection,
    DatePicker,
    FieldButton,
    ToggleOutcome,
    MatChipsModule
],
})
export class ViewPlayPage implements OnInit, OnDestroy {
    private _titleService = inject(Title);
    private _store = inject(Store);
    private _router = inject(Router);
    private _notesReturnService = inject(NotesReturnService);

    public outcome = IOutcome;
    public scoringType = IScoringType;
    protected $sessionPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    protected $expansionList = this._store.selectSignal(SessionPlayState.expansionsList);


    constructor() {
        this._titleService.setTitle('Edit Play');

        // this.scoreControl.valueChanges.pipe(
        //     takeUntilDestroyed(this._destroyRef)
        // ).subscribe((value) => {
        //     if (this.$sessionPlay()?.id) {
        //         this._store.dispatch(new SetSessionPlayByProperty(
        //             this.$sessionPlay()?.id as string,
        //             value as number, 'score')
        //         );
        //     }
        // });
    }

    ngOnInit(): void {
        const notes = this._notesReturnService.getNotes();

        if (notes !== null) {
            this._store.dispatch(new SetSessionPlayByProperty(this.$sessionPlay()?.id as string, notes || '', 'notes'));
        }

        // if (this.$sessionPlay()?.score !== undefined) {
        //     this.scoreControl.setValue(
        //         this.$sessionPlay()?.score as number,
        //         { emitEvent: false }
        //     );
        // }
    }

    ngOnDestroy(): void {
        this._store.dispatch(new ResetLogPlayState());
    }

    protected navigateToNotes() {
        this._router.navigate(['/', 'log-play', 'notes'], {
            state: {
                initialValue: this.$sessionPlay()?.notes,
                returnUrl: `/view-play/${this.$sessionPlay()?.id}/${this.$sessionPlay()?.gameId}`,
            },
            replaceUrl: true
        });
    }

    protected addDateEvent(event: Date) {
        this._store.dispatch(new SetSessionPlayByProperty(
            this.$sessionPlay()?.id as string,
            Timestamp.fromDate(event),
            'loggedDate'
        ));
    }

    protected toggleOutcome(evt: IOutcome) {
        this._store.dispatch(new SetSessionPlayByProperty(
            this.$sessionPlay()?.id as string,
            evt,
            'outcome'
        ));
    }

    protected toggleScoringType(event: MatChipListboxChange) {
        this._store.dispatch(new SetSessionPlayByProperty(
            this.$sessionPlay()?.id as string,
            event.value,
            'scoringType'
        ));
    }
}
