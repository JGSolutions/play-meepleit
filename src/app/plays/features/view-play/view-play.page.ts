import { Component, computed, DestroyRef, effect, inject, OnInit } from '@angular/core';
import { injectNavigationState } from '../../../shared/utils/navigation.utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AddPlayersToSessionPlay, FetchPlay, RemovePlayerFromSessionPlay, RemoveVariantComponent, ResetLogPlayState, SetSessionPlayByProperty, SetVariantComponents, UpdateSelectedPlayer, UpdateSoloPlayer } from '../../../log-play/data-access/session-play/session-play.actions';
import { SessionPlayState } from '../../../log-play/data-access/session-play/session-play.state';
import { IOutcome } from '../../../shared/types/plays.types';
import { ExpansionsChipList } from '../../../shared/ui/expansions-chip-list/expansions-chip-list';
import { DatePicker } from '../../../shared/ui/date-picker/date-picker';
import { Timestamp } from '@angular/fire/firestore';
import { FieldButton } from '../../../shared/ui/field-button/field-button';
import { MatChipListboxChange, MatChipsModule } from '@angular/material/chips';
import { IScoringType } from '../../../shared/types/board-game.types';
import { PlayerItem } from '../../../shared/ui/player-item/player-item';
import { UserState } from '../../../shared/data-access/user/user.state';
import { MatBottomSheetModule } from '@angular/material/bottom-sheet';
import { FetchVariantsForGame } from '../../../shared/data-access/variants/variant.actions';
import { EVariantSource, EVariantType, IVariant } from '../../../shared/data-access/variants/variant.types';
import { SelectVariantService } from '../../../shared/services/select-variant.service';
import { IPlayerOutcome, IPlayerScore } from '../../../shared/ui/player-item/player-item.typings';
import { VariantState } from '../../../shared/data-access/variants/variant.state';
import { CollapsibleToolbarDirective } from '../../../shared/directives/collapsible-toolbar.directive';
import { SectionHero } from '../../ui/section-hero/section-hero';
import { SessionNotes } from '../../../shared/ui/session-notes/session-notes';
import { NotesPageConfig } from '../../../log-play/features/log-notes/notes.types';
import { FetchGameStatsForId, UpdateGameStats } from '../../data-access/game-stats/game-stats.actions';
import { GameStatsState } from '../../data-access/game-stats/game-stats.state';

@Component({
    selector: 'app-view-play',
    templateUrl: './view-play.page.html',
    styleUrls: ['./view-play.page.scss'],
    providers: [SelectVariantService],
    imports: [
        MatButtonModule,
        MatToolbarModule,
        MatBottomSheetModule,
        MatIconModule,
        MatChipsModule,
        SectionHero,
        ExpansionsChipList,
        DatePicker,
        FieldButton,
        PlayerItem,
        RouterModule,
        CollapsibleToolbarDirective,
        SessionNotes
    ],
})
export class ViewPlayPage implements OnInit {
    private readonly _titleService = inject(Title);
    private readonly _store = inject(Store);
    private readonly _router = inject(Router);
    private readonly _route = inject(ActivatedRoute);
    private readonly _selectVariantService = inject(SelectVariantService);

    private readonly _destroyRef = inject(DestroyRef);
    private _returnUrl: string;
    private _navigationState: NotesPageConfig | null = null;

    protected readonly outcome = IOutcome;
    protected readonly scoringType = IScoringType;

    protected $authUser = this._store.selectSignal(UserState.userState);
    protected $sessionPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    protected $selectedVariantComponents = this._store.selectSignal(SessionPlayState.resolvedVariantComponents);
    protected $expansionOptions = this._store.selectSignal(SessionPlayState.variantExpansionList);
    protected $players = this._store.selectSignal(SessionPlayState.players);
    protected $getVariantsById = this._store.selectSignal(VariantState.getVariantsById);
    protected $getVariantsForGame = this._store.selectSignal(VariantState.getVariantsForGame);
    protected $getGameStatsById = this._store.selectSignal(GameStatsState.getGameStatsById);

    protected $factionById = computed((): Record<string, IVariant> => {
        const getVariantsById = this.$getVariantsById();
        const sessionPlay = this.$sessionPlay();

        if (!sessionPlay) return {};

        return getVariantsById(
            sessionPlay.gameId || '',
            EVariantType.FACTION,
            EVariantSource.BASE
        ) ?? {};
    });

    protected $factionOptions = computed(() => {
        const getVariants = this.$getVariantsForGame();
        const sessionPlay = this.$sessionPlay();

        if (!getVariants || !sessionPlay) return [];

        const variantsForGame = getVariants(
            sessionPlay.gameId || '',
            EVariantType.FACTION,
            EVariantSource.BASE
        ) ?? [];

        return variantsForGame.map(v => ({ id: v.docId ?? v.name, name: v.name }));
    });

    constructor() {
        this._titleService.setTitle('Session Play');
        this._store.dispatch(new ResetLogPlayState());

        this._navigationState = injectNavigationState<NotesPageConfig>();
        this._returnUrl = this._navigationState?.returnUrl || '';

        effect(() => {
            if (this.$sessionPlay()) {
                this._store.dispatch(new FetchGameStatsForId(
                    this.$authUser()?.uid as string,
                    this.$sessionPlay()?.gameId as string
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
                        new FetchVariantsForGame([gameId])
                    ]);
                }
            });
    }

    protected navigateToNotes() {
        const sessionPlay = this.$sessionPlay();
        this._router.navigate(['/', 'notes', sessionPlay?.id], {
            state: {
                // initialValue: sessionPlay?.notes,
                returnUrl: `/view-play/${sessionPlay?.id}/${sessionPlay?.gameId}`,
                previousReturnUrl: this._navigationState?.returnUrl,
            },
            replaceUrl: true
        });
    }

    protected navigateToFaction() {
        const sessionPlay = this.$sessionPlay();

        this._router.navigate(['/', 'variants', sessionPlay?.id, sessionPlay?.gameId], {
            state: {
                initialValue: {
                    type: EVariantType.FACTION,
                    source: EVariantSource.BASE
                },
                returnUrl: `/view-play/${sessionPlay?.id}/${sessionPlay?.gameId}`,
            },
            replaceUrl: true
        });
    }

    protected navigateToVariants() {
        const sessionPlay = this.$sessionPlay();

        this._router.navigate(['/', 'variants', sessionPlay?.id, sessionPlay?.gameId], {
            state: {
                initialValue: {
                    type: EVariantType.MODULE,
                    source: EVariantSource.EXPANSION
                },
                returnUrl: `/view-play/${sessionPlay?.id}/${sessionPlay?.gameId}`,
                // previousReturnUrl: this._navigationState?.returnUrl,
            },
            replaceUrl: true
        });
    }

    protected navigateToPlayers() {
        const sessionPlay = this.$sessionPlay();

        this._router.navigate(['/', 'players'], {
            state: {
                initialValue: {
                    gameId: sessionPlay?.gameId,
                },
                returnUrl: `/view-play/${sessionPlay?.id}/${sessionPlay?.gameId}`,
            },
            replaceUrl: true
        });
    }

    protected addBotPlayer() {
        const players = this.$players() ?? [];
        const botCount = players.filter((p) => p.uid.startsWith('bot:')).length;

        this._store.dispatch(
            new AddPlayersToSessionPlay([{ name: `Bot ${botCount + 1}` }]),
        );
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

    protected handleFactionSelection(uid: string) {
        const gameId = this.$sessionPlay()?.gameId || '';

        this._selectVariantService.openVariantSelector(
            this.$factionOptions,
            () => this.navigateToFaction(),
            (selectedId) => this._store.dispatch(new UpdateSelectedPlayer(uid, 'variantComponent', selectedId)),
            { type: EVariantType.FACTION, source: EVariantSource.BASE },
            gameId
        );
    }

    protected toggleOutcome(evt: IPlayerOutcome) {
        this._store.dispatch(new UpdateSelectedPlayer(evt.uid, 'outcome', evt.outcome));
    }

    protected handleScoreChange(evt: IPlayerScore) {
        const players = this.$players() ?? [];
        const isSolo = players.length === 1;
        const sessionPlay = this.$sessionPlay();

        const stats = this.$getGameStatsById()(sessionPlay?.gameId as string);

        // Calculate the score difference between the new input and previous score
        const currentPlayer = players.find(p => p.uid === evt.uid);
        const previousScore = currentPlayer?.score ?? 0;
        const scoreDifference = (evt.score ?? 0) - previousScore;

        const newTotalScore = (stats?.totalScore ?? 0) + scoreDifference;
        const totalPlays = stats?.totalPlays ?? 0;
        const newAvg = totalPlays > 0 ? newTotalScore / totalPlays : 0;

        if (isSolo) {
            const outcome = (stats?.avg != null && evt.score > stats.avg) ? IOutcome.WIN : IOutcome.LOSE;

            this._store.dispatch([
                new UpdateSoloPlayer(evt.uid, {
                    score: evt.score,
                    outcome
                }),
                new UpdateGameStats(
                    this.$authUser()?.uid as string,
                    sessionPlay?.gameId as string,
                    {
                        totalPlays: totalPlays,
                        totalScore: newTotalScore,
                        avg: newAvg
                    }
                ),
            ]);
        } else {
            this._store.dispatch([
                new UpdateSelectedPlayer(evt.uid, 'score', evt.score),
                new UpdateGameStats(
                    this.$authUser()?.uid as string,
                    sessionPlay?.gameId as string,
                    {
                        totalPlays: totalPlays,
                        totalScore: newTotalScore,
                        avg: newAvg
                    }
                ),
            ]);
        }
    }

    protected removePlayer(uid: string) {
        this._store.dispatch(new RemovePlayerFromSessionPlay(uid));
    }

    protected toggleScoringType(event: MatChipListboxChange) {
        this._store.dispatch(new SetSessionPlayByProperty(
            this.$sessionPlay()?.id as string,
            event.value,
            'scoringType'
        ));
    }

    protected selectExpansion() {
        const sessionPlayId = this.$sessionPlay()?.id || '';
        const gameId = this.$sessionPlay()?.gameId || '';

        this._selectVariantService.openVariantSelector(
            this.$expansionOptions,
            () => this.navigateToVariants(),
            (selectedId) => this._store.dispatch(new SetVariantComponents(sessionPlayId, selectedId)),
            { type: EVariantType.MODULE, source: EVariantSource.EXPANSION },
            gameId
        );
    }

    protected removeSelectedExpansion(evt: string) {
        this._store.dispatch(new RemoveVariantComponent(this.$sessionPlay()?.id || '', evt));
    }
}
