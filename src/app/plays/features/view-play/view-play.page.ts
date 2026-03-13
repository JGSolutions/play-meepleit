import { Component, computed, DestroyRef, effect, inject, OnDestroy, OnInit, untracked } from '@angular/core';
import { injectNavigationState } from '../../../shared/utils/navigation.utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { NotesReturnService } from '../../../log-play/features/log-notes/notes.service';
import { FetchPlay, ResetLogPlayState, SetSessionPlayByProperty, SetVariantComponents } from '../../../log-play/data-access/session-play/session-play.actions';
import { SessionPlayState } from '../../../log-play/data-access/session-play/session-play.state';
import { IOutcome } from '../../../shared/types/plays.types';
import { ExpansionSelection } from '../../../shared/ui/expansion-selection/expansion-selection';
import { DatePicker } from '../../../shared/ui/date-picker/date-picker';
import { Timestamp } from '@angular/fire/firestore';
import { FieldButton } from '../../../shared/ui/field-button/field-button';
import { MatChipListboxChange, MatChipsModule } from '@angular/material/chips';
import { IScoringType } from '../../../shared/types/board-game.types';
import { PlayerItem } from '../../../shared/ui/player-item/player-item';
import { UserState } from '../../../shared/data-access/user/user.state';
import { VariantState } from '../../../shared/data-access/variants/variant.state';
import { NotesPageConfig } from '../../../log-play/features/log-notes/notes.types';
import {
    MatBottomSheet,
    MatBottomSheetModule,
} from '@angular/material/bottom-sheet';
import { MatDialog } from '@angular/material/dialog';
import { OptionsListSheet } from '../../../shared/ui/options-list/options-list-sheet';
import { OptionsListDialog } from '../../../shared/ui/options-list/options-list-dialog';
import { MobileService } from '../../../shared/services/mobile.service';
import { FetchVariantsForGame } from '../../../shared/data-access/variants/variant.actions';
import { EVariantSource, EVariantType } from '../../../shared/data-access/variants/variant.types';

@Component({
    selector: 'app-view-play',
    templateUrl: './view-play.page.html',
    styleUrls: ['./view-play.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule,
        MatBottomSheetModule,
        MatIconModule,
        ExpansionSelection,
        DatePicker,
        FieldButton,
        MatChipsModule,
        PlayerItem,
    ],
})
export class ViewPlayPage implements OnInit, OnDestroy {
    private readonly _titleService = inject(Title);
    private readonly _store = inject(Store);
    private readonly _router = inject(Router);
    private readonly _route = inject(ActivatedRoute);
    private _bottomSheet = inject(MatBottomSheet);
    private _dialog = inject(MatDialog);
    private _mobileService = inject(MobileService);

    private readonly _notesReturnService = inject(NotesReturnService);
    private readonly _destroyRef = inject(DestroyRef);
    private _returnUrl: string;
    private _navigationState: NotesPageConfig | null = null;

    protected readonly outcome = IOutcome;
    protected readonly scoringType = IScoringType;

    protected $autUser = this._store.selectSignal(UserState.userState);
    protected $sessionPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    protected $variants = this._store.selectSignal(VariantState.selectors.variants);
    protected $selectedVariantComponents = this._store.selectSignal(SessionPlayState.resolvedVariantComponents);
    protected getVariantsForGame$ = this._store.select(VariantState.getVariantsForGame);
    protected $getVariantsForGame = this._store.selectSignal(VariantState.getVariantsForGame);

    protected $expansionListNames = computed(() => {
        const list = this.$selectedVariantComponents();
        if (!list) return '';

        return list.map(e => e.name).filter(Boolean).join(',');
    });

    protected $expansionOptions = computed(() => {
        const getVariants = this.$getVariantsForGame();
        const sessionPlay = this.$sessionPlay();

        if (!getVariants || !sessionPlay) return [];

        const variantsForGame = getVariants(
            sessionPlay.gameId || '',
            EVariantType.MODULE,
            EVariantSource.EXPANSION
        ) ?? [];

        return variantsForGame.map(v => ({ id: v.docId ?? v.name, name: v.name }));
    });

    constructor() {
        this._titleService.setTitle('Play Session Details');

        this._navigationState = injectNavigationState<NotesPageConfig>();
        this._returnUrl = this._navigationState?.returnUrl || '';

        effect(() => {
            const sessionPlay = this.$sessionPlay();
            if (!sessionPlay?.id) return;

            const returnedData = untracked(() => this._notesReturnService.getNotes());

            if (returnedData && returnedData.notes !== sessionPlay?.notes) {
                this._store.dispatch(new SetSessionPlayByProperty(
                    sessionPlay?.id as string,
                    returnedData.notes ?? '',
                    'notes'
                ));
            }
        });
    }

    ngOnInit(): void {
        this._route.paramMap
            .pipe(takeUntilDestroyed(this._destroyRef))
            .subscribe((params) => {
                const id = params.get('id');
                const gameId = params.get('gameId');

                if (id && gameId) {
                    this._store.dispatch([
                        new FetchPlay(id),
                        new FetchVariantsForGame(gameId)
                    ]);
                }
            });
    }

    ngOnDestroy(): void {
        this._store.dispatch(new ResetLogPlayState());
    }

    protected navigateToNotes() {
        const sessionPlay = this.$sessionPlay();
        this._router.navigate(['/', 'log-play', 'notes'], {
            state: {
                initialValue: sessionPlay?.notes,
                returnUrl: `/view-play/${sessionPlay?.id}/${sessionPlay?.gameId}`,
                previousReturnUrl: this._navigationState?.returnUrl,
            },
            replaceUrl: true
        });
    }

    protected navigateToFactions() {
        const sessionPlay = this.$sessionPlay();

        this._router.navigate(['/', 'factions', sessionPlay?.id, sessionPlay?.gameId], {
            state: {
                initialValue: sessionPlay?.faction,
                returnUrl: `/view-play/${sessionPlay?.id}/${sessionPlay?.gameId}`,
                previousReturnUrl: this._navigationState?.returnUrl,
            },
            replaceUrl: true
        });
    }

    protected navigateToVariants() {
        const sessionPlay = this.$sessionPlay();

        this._router.navigate(['/', 'variants', sessionPlay?.id, sessionPlay?.gameId], {
            state: {
                initialValue: sessionPlay?.expansionIds,
                returnUrl: `/view-play/${sessionPlay?.id}/${sessionPlay?.gameId}`,
                previousReturnUrl: this._navigationState?.returnUrl,
            },
            replaceUrl: true
        });
    }

    protected onBackHandler() {
        this._router.navigate([this._returnUrl], { replaceUrl: true });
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

    protected handleScoreChange(score: number) {
        this._store.dispatch(new SetSessionPlayByProperty(
            this.$sessionPlay()?.id as string,
            score,
            'score'
        ));
    }

    protected toggleScoringType(event: MatChipListboxChange) {
        this._store.dispatch(new SetSessionPlayByProperty(
            this.$sessionPlay()?.id as string,
            event.value,
            'scoringType'
        ));
    }

    protected selectExpansion() {
        const handleSelected = (selected: { id?: string; name?: string; action?: string } | undefined) => {
            if (!selected) return;

            if (selected?.action === 'ADD_VARIANT') {
                this.navigateToVariants();
                //     data: {
                //         type: EVariantType.MODULE,
                //         source: EVariantSource.EXPANSION
                //     }

                //         this._store.dispatch(new AddVariant(
                //             this.$sessionPlay()?.gameId as string,
                //             result,
                //             EVariantType.MODULE,
                //             EVariantSource.EXPANSION
                //         ));
            }

            if (selected?.id) {
                const playId = this.$sessionPlay()?.id;
                this._store.dispatch(
                    new SetVariantComponents(playId as string, selected.id)
                );
            }
        };

        if (this._mobileService.isMobile()) {
            this._bottomSheet
                .open(OptionsListSheet, {
                    height: '650px',
                    data: {
                        gameId: this.$sessionPlay()?.gameId,
                        list: this.$expansionOptions
                    },
                })
                .afterDismissed()
                .pipe(takeUntilDestroyed(this._destroyRef))
                .subscribe(handleSelected);
        } else {
            this._dialog
                .open(OptionsListDialog, {
                    width: '550px',
                    height: '650px',
                    maxWidth: '95vw',
                    panelClass: 'options-list-dialog-panel',
                    data: {
                        gameId: this.$sessionPlay()?.gameId,
                        list: this.$expansionOptions,
                        title: 'Select an expansion'
                    },
                })
                .afterClosed()
                .pipe(
                    takeUntilDestroyed(this._destroyRef)
                )
                .subscribe(handleSelected);
        }
    }
}
