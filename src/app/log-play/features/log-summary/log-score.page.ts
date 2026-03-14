import { Component, DestroyRef, effect, inject } from '@angular/core';
import { Timestamp } from '@angular/fire/firestore';
import { injectNavigationState } from '../../../shared/utils/navigation.utils';
import { NotesPageConfig } from '../log-notes/notes.types';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Store } from '@ngxs/store';
import { FetchPersonalBestScoreForGame, ResetLogPlayState, SetSessionPlayByProperty } from '../../data-access/session-play/session-play.actions';
import { Router, RouterModule } from '@angular/router';
import { SessionPlayState } from '../../data-access/session-play/session-play.state';
import { NotesReturnService } from '../log-notes/notes.service';
import { DatePicker } from '../../../shared/ui/date-picker/date-picker';
import { ExpansionSelection } from '../../../shared/ui/expansion-selection/expansion-selection';
import { FieldButton } from '../../../shared/ui/field-button/field-button';
import { MatChipListboxChange, MatChipsModule } from '@angular/material/chips';
import { IScoringType } from '../../../shared/types/board-game.types';
import { PlayerItem } from '../../../shared/ui/player-item/player-item';
import { UserState } from '../../../shared/data-access/user/user.state';
import { IOutcome } from '../../../shared/types/plays.types';
import { ExpansionsChipList } from '../../../shared/ui/expansions-chip-list/expansions-chip-list';

@Component({
    selector: 'app-log-score',
    templateUrl: './log-score.page.html',
    styleUrls: ['./log-score.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule,
        MatIconModule,
        MatChipsModule,
        RouterModule,
        DatePicker,
        ExpansionSelection,
        FieldButton,
        PlayerItem,
        ExpansionsChipList
    ],
})
export class LogScorePage {
    private _titleService = inject(Title);
    private _store = inject(Store);
    private _router = inject(Router);
    private readonly _destroyRef = inject(DestroyRef);
    private _notesReturnService = inject(NotesReturnService);
    private _navigationState: NotesPageConfig | null = null;
    private _returnUrl: string;

    public scoringType = IScoringType;
    public $selectedLogPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    public $scoringType = this._store.selectSignal(SessionPlayState.scoringType);
    public $personalBestScore = this._store.selectSignal(SessionPlayState.selectors.personalBestScore);
    public $autUser = this._store.selectSignal(UserState.userState);

    constructor() {
        let notesRedeemed = false;
        const returnedNotes = this._notesReturnService.getNotes();

        effect(() => {
            const selectedLogPlay = this.$selectedLogPlay();

            if (!selectedLogPlay?.id || !selectedLogPlay?.gameId) {
                return;
            }

            const actions: (FetchPersonalBestScoreForGame | SetSessionPlayByProperty)[] = [
                new FetchPersonalBestScoreForGame(this.$autUser()?.uid ?? '', selectedLogPlay.gameId ?? '')
            ];

            if (returnedNotes && !notesRedeemed) {
                actions.push(new SetSessionPlayByProperty(selectedLogPlay.id, returnedNotes.notes ?? '', 'notes'));
                notesRedeemed = true;
            }

            this._store.dispatch(actions);

        });

        this._titleService.setTitle('Log Play Session');
        this._navigationState = injectNavigationState<NotesPageConfig>();
        this._returnUrl = this._navigationState?.returnUrl || '/plays';
    }

    protected handleScoreChange(score: number) {
        this._store.dispatch(new SetSessionPlayByProperty(this.$selectedLogPlay()?.id || '', score, 'score'));
    }

    protected toggleOutcome(evt: IOutcome) {
        this._store.dispatch(new SetSessionPlayByProperty(this.$selectedLogPlay()?.id || '', evt, 'outcome'));
    }

    protected handleLogPlay() {
        this._store.dispatch(new SetSessionPlayByProperty(this.$selectedLogPlay()?.id || '', false, 'isDraft')).subscribe(() => {
            this._store.dispatch(new ResetLogPlayState());
            this._router.navigate(['/', 'plays']);
        })
    }

    protected addDateEvent(event: Date) {
        this._store.dispatch(new SetSessionPlayByProperty(this.$selectedLogPlay()?.id || '', Timestamp.fromDate(event), 'loggedDate'));
    }

    protected onBackHandler() {
        this._router.navigate([this._returnUrl], {
            state: { returnUrl: this._navigationState?.previousReturnUrl },
            replaceUrl: true
        });
    }

    protected navigateToNotes() {
        this._router.navigate(['/', 'log-play', 'notes'], {
            state: {
                initialValue: this.$selectedLogPlay()?.notes,
                returnUrl: '/log-play/summary',
                previousReturnUrl: this._navigationState?.returnUrl,
            }
        });
    }

    protected toggleScoringType(event: MatChipListboxChange) {
        if (event.value === this.scoringType.NO_POINTS) {
            const id = this.$selectedLogPlay()?.id;
            this._store.dispatch([
                new SetSessionPlayByProperty(id || '', null, 'score'),
                new SetSessionPlayByProperty(id || '', event.value, 'scoringType')
            ]);

            return;
        }

        this._store.dispatch(
            new SetSessionPlayByProperty(this.$selectedLogPlay()?.id || '', event.value, 'scoringType')
        );
    }

    // protected select() {
    //     const handleSelected = (selected: { id?: string; name?: string; action?: string } | undefined) => {
    //         if (!selected) return;

    //         if (selected?.action === 'ADD_VARIANT') {
    //             this.navigateToVariants();
    //         }

    //         if (selected?.id) {
    //             const playId = this.$sessionPlay()?.id;
    //             this._store.dispatch(
    //                 new SetVariantComponents(playId as string, selected.id)
    //             );
    //         }
    //     };

    //     if (this._mobileService.isMobile()) {
    //         this._bottomSheet
    //             .open(OptionsListSheet, {
    //                 height: '650px',
    //                 data: {
    //                     gameId: this.$selectedLogPlay()?.gameId,
    //                     list: this.$expansionOptions
    //                 },
    //             })
    //             .afterDismissed()
    //             .pipe(takeUntilDestroyed(this._destroyRef))
    //             .subscribe(handleSelected);
    //     } else {
    //         this._dialog
    //             .open(OptionsListDialog, {
    //                 width: '550px',
    //                 height: '650px',
    //                 maxWidth: '95vw',
    //                 panelClass: 'options-list-dialog-panel',
    //                 data: {
    //                     gameId: this.$selectedLogPlay()?.gameId,
    //                     list: this.$expansionOptions,
    //                     title: 'Select an expansion'
    //                 },
    //             })
    //             .afterClosed()
    //             .pipe(
    //                 takeUntilDestroyed(this._destroyRef)
    //             )
    //             .subscribe(handleSelected);
    //     }
    // }
}
