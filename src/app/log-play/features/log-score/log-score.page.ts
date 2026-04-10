import { Component, computed, effect, inject } from '@angular/core';
import { Timestamp } from '@angular/fire/firestore';
import { DecimalPipe } from '@angular/common';
import { injectNavigationState } from '../../../shared/utils/navigation.utils';
import { NotesPageConfig } from '../log-notes/notes.types';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Store } from '@ngxs/store';
import { AddPlayersToSessionPlay, RemovePlayerFromSessionPlay, RemoveSessionPlay, ResetLogPlayState, SetSessionPlayByProperty, SetVariantComponents, UpdateSoloPlayer, UpdateSelectedPlayer, FetchHighestScoreForGameByUser } from '../../data-access/session-play/session-play.actions';
import { Router, RouterModule } from '@angular/router';
import { SessionPlayState } from '../../data-access/session-play/session-play.state';
import { DatePicker } from '../../../shared/ui/date-picker/date-picker';
import { FieldButton } from '../../../shared/ui/field-button/field-button';
import { MatChipListboxChange, MatChipsModule } from '@angular/material/chips';
import { IScoringType } from '../../../shared/types/board-game.types';
import { PlayerItem } from '../../../shared/ui/player-item/player-item';
import { ExpansionsChipList } from '../../../shared/ui/expansions-chip-list/expansions-chip-list';
import { SelectVariantService } from '../../../shared/services/select-variant.service';
import { EVariantSource, EVariantType, IVariant } from '../../../shared/data-access/variants/variant.types';
import { VariantState } from '../../../shared/data-access/variants/variant.state';
import { IPlayerOutcome, IPlayerScore } from '../../../shared/ui/player-item/player-item.typings';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SectionHero } from '../../../plays/ui/section-hero/section-hero';
import { ScrollOpacityDirective } from '../../../shared/directives/scroll-opacity.directive';
import { MatDialog } from '@angular/material/dialog';
import { AlertDialog } from '../../../shared/ui/alert-dialog/alert-dialog';
import { FetchGameStatsForId, UpdateGameStats } from '../../../plays/data-access/game-stats/game-stats.actions';
import { UserState } from '../../../shared/data-access/user/user.state';
import { GameStatsState } from '../../../plays/data-access/game-stats/game-stats.state';
import { IOutcome } from '../../../shared/types/plays.types';
import { StatCard } from "../../../profile/ui/stat-card/stat-card";
import { IGameStats } from '../../../plays/data-access/game-stats/game-stats.types';

@Component({
    selector: 'app-log-score',
    templateUrl: './log-score.page.html',
    styleUrls: ['./log-score.page.scss'],
    providers: [SelectVariantService],
    imports: [
        MatButtonModule,
        MatToolbarModule,
        MatIconModule,
        MatChipsModule,
        RouterModule,
        DatePicker,
        FieldButton,
        PlayerItem,
        ExpansionsChipList,
        SectionHero,
        StatCard,
        ScrollOpacityDirective,
        DecimalPipe
    ],
})
export class LogScorePage {
    private _titleService = inject(Title);
    private _store = inject(Store);
    private _router = inject(Router);
    private _snackBar = inject(MatSnackBar);
    private _dialog = inject(MatDialog);
    private readonly _selectVariantService = inject(SelectVariantService);

    private _navigationState: NotesPageConfig | null = null;
    private _returnUrl: string;
    public scoringType = IScoringType;
    protected $selectedLogPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    protected $players = this._store.selectSignal(SessionPlayState.players);
    protected $personalBestScore = this._store.selectSignal(SessionPlayState.selectors.personalBestScore);
    protected $getVariantsForGame = this._store.selectSignal(VariantState.getVariantsForGame);
    protected $getVariantsById = this._store.selectSignal(VariantState.getVariantsById);
    protected $authUser = this._store.selectSignal(UserState.userState);
    protected $getGameStatsById = this._store.selectSignal(GameStatsState.getGameStatsById);

    protected $expansionOptions = computed(() => {
        const getVariants = this.$getVariantsForGame();
        const sessionPlay = this.$selectedLogPlay();

        if (!getVariants || !sessionPlay || !sessionPlay.gameId) return [];

        const variantsForGame = getVariants(
            sessionPlay.gameId,
            EVariantType.MODULE,
            EVariantSource.EXPANSION
        ) ?? [];

        return variantsForGame.map(v => ({ id: v.docId ?? v.name, name: v.name }));
    });

    protected $factionOptions = computed(() => {
        const getVariants = this.$getVariantsForGame();
        const sessionPlay = this.$selectedLogPlay();

        if (!getVariants || !sessionPlay || !sessionPlay.gameId) return [];

        const variantsForGame = getVariants(
            sessionPlay.gameId,
            EVariantType.FACTION,
            EVariantSource.BASE
        ) ?? [];

        return variantsForGame.map(v => ({ id: v.docId ?? v.name, name: v.name }));
    });

    protected $factionById = computed((): Record<string, IVariant> => {
        const getVariantsById = this.$getVariantsById();
        const sessionPlay = this.$selectedLogPlay();

        if (!getVariantsById || !sessionPlay || !sessionPlay.gameId) return {};

        return getVariantsById(
            sessionPlay.gameId,
            EVariantType.FACTION,
            EVariantSource.BASE
        ) ?? {};
    });

    protected $overviewStats = computed((): IGameStats | undefined => {
        const sessionPlay = this.$selectedLogPlay();

        if (!sessionPlay || !sessionPlay.gameId) return undefined;

        return this.$getGameStatsById()(sessionPlay.gameId);
    });

    constructor() {
        this._titleService.setTitle('Log Play Session');
        this._navigationState = injectNavigationState<NotesPageConfig>();
        this._returnUrl = this._navigationState?.returnUrl || '/plays';

        effect(() => {
            const sessionPlay = this.$selectedLogPlay();

            if (sessionPlay?.id) {
                this._store.dispatch([
                    new FetchGameStatsForId(
                        this.$authUser()?.uid as string,
                        sessionPlay.gameId as string
                    ),
                    new FetchHighestScoreForGameByUser(
                        sessionPlay.gameId as string,
                        this.$authUser()?.uid as string
                    )
                ]);
            }
        });
    }

    protected handleScoreChange(evt: IPlayerScore) {
        const players = this.$players() ?? [];
        const isSolo = players.length === 1;

        if (isSolo) {
            const stats = this.$getGameStatsById()?.(this.$selectedLogPlay()?.gameId || '');

            const outcome = (stats?.avg != null && evt.score > stats.avg) ? IOutcome.WIN : IOutcome.LOSE;

            this._store.dispatch(new UpdateSoloPlayer(evt.uid, {
                score: evt.score,
                outcome
            }));
        } else {
            this._store.dispatch(new UpdateSelectedPlayer(evt.uid, 'score', evt.score));
        }
    }

    protected toggleOutcome(evt: IPlayerOutcome) {
        this._store.dispatch(new UpdateSelectedPlayer(evt.uid, 'outcome', evt.outcome));
    }

    protected handleLogPlay() {
        const sessionPlay = this.$selectedLogPlay();
        const user = this.$authUser();

        if (!sessionPlay?.gameId || !sessionPlay?.id || !user?.uid) {
            return;
        }

        const currentPlayer = sessionPlay.players?.find(p => p.uid === user.uid);
        if (!currentPlayer) {
            return;
        }

        const stats = this.$getGameStatsById()?.(sessionPlay.gameId);
        const newTotalPlays = (stats?.totalPlays ?? 0) + 1;
        const newTotalScore = (stats?.totalScore ?? 0) + (currentPlayer.score ?? 0);
        const newAvg = newTotalScore / (newTotalPlays || 1);

        this._store.dispatch([
            new UpdateGameStats(
                user.uid,
                sessionPlay.gameId,
                {
                    totalPlays: newTotalPlays,
                    totalScore: newTotalScore,
                    avg: newAvg
                }
            ),
            new SetSessionPlayByProperty(sessionPlay.id, false, 'isDraft')
        ]).subscribe(() => {
            this._router.navigate(['/', 'game-profile', sessionPlay.gameId, user.uid]);
            this._store.dispatch(new ResetLogPlayState());
        });
    }

    protected addDateEvent(event: Date) {
        this._store.dispatch(new SetSessionPlayByProperty(
            this.$selectedLogPlay()?.id || '',
            Timestamp.fromDate(event),
            'loggedDate'
        ));
    }

    protected onBackHandler() {
        this._router.navigate([this._returnUrl], {
            state: { returnUrl: this._navigationState?.previousReturnUrl },
            replaceUrl: true
        });
    }

    protected navigateToNotes() {
        this._router.navigate(['/', 'notes', this.$selectedLogPlay()?.id], {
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

    protected navigateToVariants() {
        const sessionPlay = this.$selectedLogPlay();

        this._router.navigate(['/', 'variants', sessionPlay?.id, sessionPlay?.gameId], {
            state: {
                initialValue: {
                    type: EVariantType.MODULE,
                    source: EVariantSource.EXPANSION
                },
                returnUrl: `/log-play/summary`,
                // previousReturnUrl: this._navigationState?.returnUrl,
            },
            replaceUrl: true
        });
    }

    protected navigateToFaction() {
        const sessionPlay = this.$selectedLogPlay();

        this._router.navigate(['/', 'variants', sessionPlay?.id, sessionPlay?.gameId], {
            state: {
                initialValue: {
                    type: EVariantType.FACTION,
                    source: EVariantSource.BASE
                },
                returnUrl: `/log-play/summary`,
                // previousReturnUrl: this._navigationState?.returnUrl,
            },
            replaceUrl: true
        });
    }

    protected selectExpansion() {
        const sessionPlayId = this.$selectedLogPlay()?.id || '';
        const gameId = this.$selectedLogPlay()?.gameId || '';

        this._selectVariantService.openVariantSelector(
            this.$expansionOptions,
            () => this.navigateToVariants(),
            (selectedId) => this._store.dispatch(new SetVariantComponents(sessionPlayId, selectedId)),
            { type: EVariantType.MODULE, source: EVariantSource.EXPANSION },
            gameId
        );
    }

    protected handleFactionSelection(uid: string) {
        const gameId = this.$selectedLogPlay()?.gameId || '';

        this._selectVariantService.openVariantSelector(
            this.$factionOptions,
            () => this.navigateToFaction(),
            (selectedId) => this._store.dispatch(new UpdateSelectedPlayer(uid, 'variantComponent', selectedId)),
            { type: EVariantType.FACTION, source: EVariantSource.BASE },
            gameId
        );
    }

    protected navigateToPlayers() {
        const sessionPlay = this.$selectedLogPlay();

        this._router.navigate(['/', 'players'], {
            state: {
                initialValue: {
                    gameId: sessionPlay?.gameId,
                },
                returnUrl: '/log-play/summary',
                previousReturnUrl: this._navigationState?.returnUrl,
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

    protected removePlayer(uid: string) {
        this._store.dispatch(new RemovePlayerFromSessionPlay(uid));
    }

    protected handleDeletePlay() {
        const id = this.$selectedLogPlay()?.id;

        if (!id) return;

        this._dialog.open(AlertDialog, {
            data: {
                title: 'Delete Play',
                message: 'Are you sure you want to delete this play from your drafts?',
                confirmButtonText: 'Delete',
                cancelButtonText: 'Cancel',
                confirmColor: 'warn'
            }
        }).afterClosed().subscribe((confirmed) => {
            if (confirmed) {
                this._store.dispatch(new RemoveSessionPlay(id)).subscribe(() => {
                    this._openSnackBar();
                    this._store.dispatch(new ResetLogPlayState());
                    this._router.navigate(['/', 'plays']);
                });
            }
        });
    }

    private _openSnackBar() {
        this._snackBar.open('Session play has been removed from your drafts', undefined, {
            duration: 5000
        });
    }
}
