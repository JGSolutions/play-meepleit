import { Component, computed, DestroyRef, effect, inject, OnDestroy, Signal } from '@angular/core';
import { injectNavigationState } from '../../../shared/utils/navigation.utils';
import { NotesPageConfig } from '../../../log-play/features/log-notes/notes.types';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { UserState } from '../../../shared/data-access/user/user.state';
import { FetchAIFeedback, FetchPlaysForGame, ResetGameProfileState } from '../../data-access/game-profile/game-profile.actions';
import { GameProfileState } from '../../data-access/game-profile/game-profile.state';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IOutcome } from '../../../shared/types/plays.types';
import { StatCard } from '../../../profile/ui/stat-card/stat-card';
import { SectionHero } from '../../ui/section-hero/section-hero';
import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';
import { EChartsCoreOption } from 'echarts/core';
import * as echarts from 'echarts/core';
import { BarChart, ScatterChart } from 'echarts/charts';
import { GridComponent, LegendComponent, MarkLineComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { LineChart } from 'echarts/charts';
import { TooltipComponent } from 'echarts/components';
import { RadarChart } from 'echarts/charts';
import { IProfile } from '../../../shared/data-access/user/user.types';
import { environment } from '../../../../environments/environment';
import { SocialShareDialogComponent } from '../../../shared/ui/social-share-dialog/social-share-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { MobileService } from '../../../shared/services/mobile.service';
import { Logo } from "../../../shared/ui/logo/logo";
import { GameProfileItem } from '../../ui/game-profile-item/game-profile-item';
import { getNiceMax, getThemeColor, wrapLabel } from '../../../shared/utils/chart.utils';
import { ScrollOpacityDirective } from '../../../shared/directives/scroll-opacity.directive';
import { FetchVariantsForGame } from '../../../shared/data-access/variants/variant.actions';
import { FetchHasDraftSessionPlay, StartDraftSessionPlay } from '../../../log-play/data-access/session-play/session-play.actions';
import { SessionPlayState } from '../../../log-play/data-access/session-play/session-play.state';
import { AsyncPipe } from '@angular/common';

echarts.use([RadarChart, BarChart, ScatterChart, GridComponent, CanvasRenderer, LineChart, TooltipComponent, MarkLineComponent, LegendComponent]);
@Component({
    selector: 'app-game-profile',
    templateUrl: './game-profile.page.html',
    styleUrls: ['./game-profile.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule,
        MatCardModule,
        MatIconModule,
        RouterModule,
        StatCard,
        MatExpansionModule,
        SectionHero,
        NgxEchartsDirective,
        Logo,
        GameProfileItem,
        ScrollOpacityDirective,
        AsyncPipe
    ],
    providers: [
        provideEchartsCore({ echarts })
    ],
})
export class GameProfilePage implements OnDestroy {
    private _store = inject(Store);
    private _route = inject(ActivatedRoute);
    private _destroyRef = inject(DestroyRef);
    private _titleService = inject(Title);
    private _router = inject(Router);
    private _mobileService = inject(MobileService);
    private _navigationState: NotesPageConfig | null = null;
    private _returnUrl: string;

    public $mostRecentPlays = this._store.selectSignal(GameProfileState.mostRecentPlays);
    public $plays = this._store.selectSignal(GameProfileState.selectors.plays);
    public $aiFeedback = this._store.selectSignal(GameProfileState.selectors.aiFeedback);
    public $gameDetails = this._store.selectSignal(GameProfileState.getGameDetails);
    public $dataScores = this._store.selectSignal(GameProfileState.dataScores);
    public $highestScore = this._store.selectSignal(GameProfileState.highestScore);
    public $lowestScore = this._store.selectSignal(GameProfileState.lowestScore);
    public $winPercentRate = this._store.selectSignal(GameProfileState.winPercentRate);
    public $outcomeCounts = this._store.selectSignal(GameProfileState.outComeCounts);
    public $dataFactions = this._store.selectSignal(GameProfileState.dataFactions);
    public $authUser = this._store.selectSignal(UserState.userState);
    public $firstPlayed = this._store.selectSignal(GameProfileState.firstPlayed);
    public $gameProfileItems = this._store.selectSignal(GameProfileState.gameProfileItems);
    public $averageScorePerExpansion = this._store.selectSignal(GameProfileState.averageScorePerExpansion);
    protected hasDraftSessionPlay$ = this._store.select(SessionPlayState.selectors.hasDraftSessionPlay);

    public outcome = IOutcome;
    public profile: IProfile;
    readonly dialog = inject(MatDialog);

    protected $chartWinLossOption: Signal<EChartsCoreOption> = computed(() => {
        const data = this.$dataScores();

        return {
            legend: {
                data: ['Win', 'Loss'],
                top: '1%',
                textStyle: {
                    color: '#ffffff'
                }
            },
            grid: {
                left: '0',
                right: '0',
                top: '15%',
                bottom: '1%',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                data: data?.dates,
                axisLabel: {
                    rotate: 45,
                    fontSize: 10
                }
            },
            yAxis: {
                type: 'value',
                splitLine: {
                    show: true,
                    lineStyle: {
                        color: '#424242',
                        width: 1,
                        type: 'solid'
                    }
                }
            },
            series: [
                // Base line connecting all points
                {
                    name: 'Score',
                    data: data?.scores,
                    type: 'line',
                    smooth: true,
                    lineStyle: {
                        width: 1,
                        color: '#6c6c6cff'
                    },
                    showSymbol: false,  // Hide the dots on this series
                    markLine: {
                        silent: false,
                        symbol: 'circle',
                        symbolSize: 4,
                        lineStyle: {
                            type: 'solid',
                            color: '#c00100',
                            width: 1
                        },
                        label: {
                            show: true,
                            position: 'middle',
                            fontSize: 12,
                            color: '#ffffff',
                            backgroundColor: '#c00100',
                            padding: [4, 8],
                            borderRadius: 4
                        },
                        data: [
                            { type: 'average', name: 'Avg Score' }
                        ]
                    }
                },
                // Win points overlay
                {
                    name: 'Win',
                    data: data?.dates.map((_, index) => {
                        const play = data?.sortedPlays[index];
                        return play?.outcome === this.outcome.WIN ? data?.scores[index] : null;
                    }),
                    type: 'scatter',  // Use scatter instead of line
                    itemStyle: {
                        color: '#4caf50'
                    },
                    symbolSize: 12
                },
                // Loss points overlay
                {
                    name: 'Loss',
                    data: data?.dates.map((_, index) => {
                        const play = data?.sortedPlays[index];
                        return play?.outcome !== this.outcome.WIN ? data?.scores[index] : null;
                    }),
                    type: 'scatter',  // Use scatter instead of line
                    itemStyle: {
                        color: '#f44336'
                    },
                    symbolSize: 12
                }
            ],
            tooltip: {
                trigger: 'axis',
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                formatter: (params: any) => {
                    const dataIndex = params[0].dataIndex;
                    const play = data?.sortedPlays[dataIndex];
                    const score = data?.scores[dataIndex];
                    return `
                ${params[0].name}<br/>
                Score: ${score}<br/>
                Result: ${play?.outcome === this.outcome.WIN ? 'Won' : 'Lost'}
            `;
                }
            }
        };
    });

    /** Memoized aggregation: stats per faction derived from play data only. */
    private $factionStats = computed(() => {
        const data = this.$dataFactions();

        if (!data?.sortedPlays?.length || !data.factions.length) {
            return null;
        }

        const stats: Record<string, { avg: number; count: number; wins: number }> = {};
        const raw: Record<string, { sum: number; count: number; wins: number }> = {};

        for (const play of data.sortedPlays) {
            if (!play.faction) continue;
            if (!raw[play.faction]) {
                raw[play.faction] = { sum: 0, count: 0, wins: 0 };
            }
            raw[play.faction].sum += play.score;
            raw[play.faction].count++;
            if (play.outcome === this.outcome.WIN) raw[play.faction].wins++;
        }

        for (const [faction, s] of Object.entries(raw)) {
            stats[faction] = {
                avg: Math.round(s.sum / s.count),
                count: s.count,
                wins: s.wins
            };
        }

        const factions = data.factions.filter(f => !!stats[f]);
        const ordered = [...factions].sort((a, b) => stats[a].avg - stats[b].avg);
        const maxScore = Math.max(...ordered.map(f => stats[f].avg), 0);

        return { stats, ordered, maxScore };
    });

    protected $chartFactionOption: Signal<EChartsCoreOption> = computed(() => {
        const faction = this.$factionStats();

        if (!faction) {
            return {};
        }

        const { stats, ordered, maxScore } = faction;
        const xMax = maxScore > 0 ? getNiceMax(maxScore + Math.max(maxScore * 0.05, 2), 10) : 10;
        const primaryColor = getThemeColor('--mat-sys-tertiary');
        const onSurfaceColor = getThemeColor('--mat-sys-on-surface');

        return {
            grid: {
                left: '0',
                right: '8%',
                top: '5%',
                bottom: '1%',
                containLabel: true
            },
            xAxis: {
                type: 'value',
                min: 0,
                max: xMax,
                splitLine: {
                    show: true,
                    lineStyle: {
                        color: onSurfaceColor,
                        width: 1,
                        type: 'solid'
                    }
                }
            },
            yAxis: {
                type: 'category',
                data: ordered,
                axisLabel: {
                    fontSize: 11,
                    color: onSurfaceColor,
                    formatter: (value: string) => wrapLabel(value)
                }
            },
            series: [
                {
                    name: 'Avg Score',
                    type: 'bar',
                    barWidth: 20,
                    barMaxWidth: 25,
                    data: ordered.map(f => ({
                        value: stats[f].avg,
                        itemStyle: { color: primaryColor }
                    })),
                    label: {
                        show: true,
                        position: 'right',
                        color: onSurfaceColor,
                        formatter: '{c}'
                    }
                }
            ],
            tooltip: {
                trigger: 'axis',
                axisPointer: { type: 'shadow' },
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                formatter: (params: any) => {
                    const f = ordered[params[0].dataIndex];
                    const s = stats[f];
                    const winRate = Math.round((s.wins / s.count) * 100);
                    return `
                        <strong>${f}</strong><br/>
                        Avg Score: ${s.avg}<br/>
                        Plays: ${s.count}<br/>
                        Win Rate: ${winRate}%
                    `;
                }
            }
        };
    });

    protected $radarFactionOption: Signal<EChartsCoreOption> = computed(() => {
        const data = this.$dataFactions();

        if (!data || !data.factions || data.factions.length === 0) {
            return {};
        }

        // First, count how many times each faction was played
        const factionCounts = data.sortedPlays.reduce((acc, play) => {
            const faction = play.faction ?? '';
            acc[faction] = (acc[faction] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        // Ensure the counts match the order of data.factions used in the radar indicators
        const counts = data.factions.map(name => factionCounts[name || ''] || 0);
        const maxCount = counts.length > 0 ? Math.max(...counts) : 0;

        return {
            radar: {
                indicator: data.factions.map(name => ({
                    name: name || 'N/A',
                    max: getNiceMax(maxCount, 5)
                })),
                radius: '75%', // Increase radius to reduce padding
                center: ['50%', '55%'], // Adjust center to use more space
                shape: 'polygon',
                splitNumber: 5,
                axisName: {
                    color: '#eee',
                    fontSize: 12,
                    formatter: (value: string) => wrapLabel(value),
                },
                splitLine: {
                    lineStyle: {
                        color: '#424242'
                    }
                },
                splitArea: {
                    show: true,
                    areaStyle: {
                        color: ['rgba(66, 66, 66, 0.1)', 'rgba(66, 66, 66, 0.2)']
                    }
                },
                axisLine: {
                    lineStyle: {
                        color: '#424242'
                    }
                }
            },
            series: [
                {
                    // name: 'Factions Played With',
                    type: 'radar',
                    data: [
                        {
                            value: counts,
                            name: 'Faction Usage',
                            areaStyle: {
                                color: 'rgba(192, 1, 0, 0.3)'
                            },
                            lineStyle: {
                                color: '#c00100',
                                width: 2
                            },
                            itemStyle: {
                                color: '#c00100'
                            }
                        }
                    ]
                }
            ],
            tooltip: {
                trigger: 'item',
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                formatter: (params: any) => {
                    const factions = data?.factions || [];
                    const values = params.value || [];
                    const list = factions.map((name, i) => `• ${name}: ${values[i] || 0}`).join('<br/>');
                    return `
                        <strong>${params.name}</strong><br/>
                        ${list}
                    `;
                }
            }
        };
    });

    protected $chartExpansionOption: Signal<EChartsCoreOption> = computed(() => {
        const data = this.$averageScorePerExpansion();

        if (!data?.length) {
            return {};
        }

        const baseRow = data.find((d) => d.name === 'Base Game');
        const expansions = data
            .filter((d) => d.name !== 'Base Game')
            .sort((a, b) => a.averageScore - b.averageScore);
        const ordered = baseRow ? [baseRow, ...expansions] : expansions;

        const maxScoreAvg = Math.max(...ordered.map((d) => d.averageScore), 0);
        const maxScoreHighest = Math.max(...ordered.map((d) => d.highestScore), 0);
        const maxScore = Math.max(maxScoreAvg, maxScoreHighest);
        const xMax = maxScore > 0 ? getNiceMax(maxScore + Math.max(maxScore * 0.05, 2), 10) : 10;
        const showBaseMarkLine = !!baseRow && expansions.length > 0;

        const primaryColor = getThemeColor('--mat-sys-tertiary');
        const secondaryColor = getThemeColor('--mat-sys-primary');
        const vv = getThemeColor('--mat-sys-primary');
        // const outlineColor = getThemeColor('--mat-sys-outline');
        // const outlineVariantColor = getThemeColor('--mat-sys-outline-variant');
        const onSurfaceColor = getThemeColor('--mat-sys-on-surface');
        // const onSurfaceVariantColor = getThemeColor('--mat-sys-on-surface-variant');

        return {
            legend: {
                data: ['Average Score', 'Highest Score'],
                top: '0%',
                textStyle: {
                    color: onSurfaceColor
                }
            },
            grid: {
                left: '0',
                right: '5%',
                top: '10%',
                bottom: '1%',
                containLabel: true
            },
            xAxis: {
                type: 'value',
                min: 0,
                max: xMax,
                splitLine: {
                    show: true,
                    lineStyle: {
                        color: onSurfaceColor,
                        width: 1,
                        type: 'solid'
                    }
                }
            },
            yAxis: {
                type: 'category',
                data: ordered.map((d) => d.name),
                axisLabel: {
                    fontSize: 12,
                    color: onSurfaceColor,
                    formatter: (value: string) => wrapLabel(value)
                }
            },
            series: [
                {
                    name: 'Average Score',
                    type: 'bar',
                    barGap: '10%',
                    barMaxWidth: 25,
                    data: ordered.map((d) => ({
                        value: d.averageScore,
                        itemStyle: {
                            color: primaryColor
                        }
                    })),
                    label: {
                        show: true,
                        position: 'right',
                        color: onSurfaceColor,
                        formatter: '{c}'
                    },
                    markLine: showBaseMarkLine
                        ? {
                            silent: true,
                            symbol: 'none',
                            lineStyle: {
                                type: 'dashed',
                                color: vv,
                                width: 1
                            },
                            label: {
                                show: true,
                                color: vv,
                                fontSize: 11,
                                formatter: 'Base avg'
                            },
                            data: [{ xAxis: baseRow!.averageScore }]
                        }
                        : undefined
                },
                {
                    name: 'Highest Score',
                    type: 'bar',
                    barMaxWidth: 25,
                    data: ordered.map((d) => ({
                        value: d.highestScore,
                        itemStyle: {
                            color: secondaryColor
                        }
                    })),
                    label: {
                        show: true,
                        position: 'right',
                        color: onSurfaceColor,
                        formatter: '{c}'
                    }
                }
            ],
            tooltip: {
                trigger: 'axis',
                axisPointer: {
                    type: 'shadow'
                },
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                formatter: (params: any) => {
                    const item = ordered[params[0].dataIndex];
                    const delta =
                        baseRow && item.name !== 'Base Game'
                            ? item.averageScore - baseRow.averageScore
                            : null;
                    const deltaLine =
                        delta === null
                            ? ''
                            : `<br/>vs base: ${delta > 0 ? '+' : ''}${delta}`;
                    return `
                        <strong>${item.name}</strong><br/>
                        Average score: ${item.averageScore}<br/>
                        Highest score: ${item.highestScore}<br/>
                        Plays: ${item.playCount}${deltaLine}
                    `;
                }
            }
        };
    });

    constructor() {
        this._navigationState = injectNavigationState<NotesPageConfig>();
        this._returnUrl = this._navigationState?.returnUrl || '/plays';

        effect(() => {
            this._titleService.setTitle(this.$gameDetails()?.gameName || 'Game Profile');
        });

        this.profile = this._route.snapshot.data['profile'];

        this._route.paramMap.pipe(
            takeUntilDestroyed(this._destroyRef)
        ).subscribe((params) => {
            const gameId = params.get('gameId');

            if (gameId) {
                this._store.dispatch([
                    new FetchPlaysForGame(this.profile.uid || '', gameId),
                    new FetchAIFeedback(this.profile.uid || '', gameId),
                    new FetchVariantsForGame([gameId]),
                    new FetchHasDraftSessionPlay(this.profile.uid || '')
                ]);
            }
        });
    }

    ngOnDestroy(): void {
        this._store.dispatch(new ResetGameProfileState());
    }

    protected shareClick() {
        const url = `${environment.domainApi}game-profile/${this.$gameDetails()?.gameId}/${this.profile.uid}`;

        if (navigator.share && this._mobileService.isMobile()) {
            navigator.share({
                title: `MeepleIt Stats`,
                text: `Check out my ${this.$gameDetails()?.gameName} stats!`,
                url,
            })
                .then(() => console.log('Successful share'))
                .catch(error => console.error('Error sharing:', error));
        } else {
            this.dialog.open(SocialShareDialogComponent, {
                width: '600px',
                data: {
                    title: `MeepleIt Stats`,
                    url,
                    message: `Check out my ${this.$gameDetails()?.gameName} stats!`
                }
            });
        }
    }

    protected navGameDetails(playId: string, gameId: string) {
        this._router.navigate(['/', 'view-play', playId, gameId], {
            state: {
                initialValue: 'test',
                returnUrl: `/game-profile/${gameId}/${this.profile.uid}`,
                previousReturnUrl: this._navigationState?.returnUrl,
            }
        });
    }

    protected onBackHandler() {
        this._router.navigate([this._returnUrl], {
            state: { returnUrl: this._navigationState?.previousReturnUrl },
            replaceUrl: true
        });
    }

    protected startDraftSessionPlay() {
        this._store.dispatch(new StartDraftSessionPlay(
            this.$gameDetails()?.gameId || '',
            this.$authUser()!)
        ).subscribe(() => {
            this._router.navigate(['/', 'log-play', 'summary']);
        });
    }
}
