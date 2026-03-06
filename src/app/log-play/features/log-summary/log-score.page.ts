import { Component, computed, effect, inject, Signal } from '@angular/core';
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
import { FetchExpansionsByIds } from '../../../shared/data-access/expansion/expansion.actions';
import { ExpansionState } from '../../../shared/data-access/expansion/expansion.state';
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
        PlayerItem
    ],
})
export class LogScorePage {
    private _titleService = inject(Title);
    private _store = inject(Store);
    private _router = inject(Router);
    private _notesReturnService = inject(NotesReturnService);
    private _navigationState: NotesPageConfig | null = null;
    private _returnUrl: string;

    public scoringType = IScoringType;
    public $selectedLogPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    public $scoringType = this._store.selectSignal(SessionPlayState.scoringType);
    public $combinedFactions = this._store.selectSignal(SessionPlayState.combinedFactionsForGameAndExpansions);
    public $personalBestScore = this._store.selectSignal(SessionPlayState.selectors.personalBestScore);
    public $autUser = this._store.selectSignal(UserState.userState);
    protected $expIds = this._store.selectSignal(ExpansionState.expansionsById);

    protected $selectedExpansionList: Signal<string> = computed(() => {
        const selectedExpansions = this.$selectedLogPlay()?.expansionIds;

        if (!selectedExpansions) {
            return '';
        }

        return selectedExpansions.map((e: string) => this.$expIds()(e)[e]?.name).filter(Boolean).join(',');
    });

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

            const selectedExpansionIds = this.$selectedLogPlay()?.expansionIds;

            if (selectedExpansionIds && selectedExpansionIds.length > 0) {
                this._store.dispatch(new FetchExpansionsByIds(selectedExpansionIds));
            }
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
            this._store.dispatch([
                new SetSessionPlayByProperty(this.$selectedLogPlay()?.id || '', null, 'score'),
                new SetSessionPlayByProperty(this.$selectedLogPlay()?.id || '', event.value, 'scoringType')
            ]);

            return;
        }

        this._store.dispatch(
            new SetSessionPlayByProperty(this.$selectedLogPlay()?.id || '', event.value, 'scoringType')
        );
    }
}
