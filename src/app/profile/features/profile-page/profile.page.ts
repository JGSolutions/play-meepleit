import { ChangeDetectionStrategy, Component, computed, DestroyRef, effect, inject, Signal, untracked } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink, RouterModule } from '@angular/router';
import { UserState } from '../../../shared/data-access/user/user.state';
import { IProfile } from '../../../shared/data-access/user/user.types';
import { StatCard } from '../../ui/stat-card/stat-card';
import { ProfileState } from '../../data-access/profile/profile.state';
import { EDateFilter } from '../../data-access/profile/profile.types';
import { FetchSessionPlays, FetchTotalSessionPlaysCount, SetDateFilter } from '../../data-access/profile/profile.actions';
import { FetchVariantsForGame } from '../../../shared/data-access/variants/variant.actions';
import { combineLatest, map, Observable, shareReplay, take, withLatestFrom } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProfileGameImage } from '../../../shared/ui/profile-game-image/profile-game-image';
import { Logo } from '../../../shared/ui/logo/logo';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { DateFilterDialog } from '../../../shared/ui/date-filter-dialog/date-filter-dialog';
import { CollapsibleToolbarDirective } from '../../../shared/directives/collapsible-toolbar.directive';


import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';
// import { EChartsCoreOption } from 'echarts/core';
import * as echarts from 'echarts/core';
import { BarChart, ScatterChart } from 'echarts/charts';
import { GridComponent, LegendComponent, MarkLineComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { LineChart } from 'echarts/charts';
import { TooltipComponent } from 'echarts/components';
import { RadarChart } from 'echarts/charts';
import { EChartsCoreOption } from 'echarts/core';
import { getNiceMax, wrapLabel } from '../../../shared/utils/chart.utils';
import { environment } from '../../../../environments/environment';
import { MobileService } from '../../../shared/services/mobile.service';
import { SocialShareDialogComponent } from '../../../shared/ui/social-share-dialog/social-share-dialog.component';

echarts.use([RadarChart, BarChart, ScatterChart, GridComponent, CanvasRenderer, LineChart, TooltipComponent, MarkLineComponent, LegendComponent]);
@Component({
    selector: 'app-profile-page',
    templateUrl: './profile.page.html',
    styleUrls: ['./profile.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule,
        MatIconModule,
        RouterModule,
        RouterLink,
        StatCard,
        ProfileGameImage,
        CollapsibleToolbarDirective,
        Logo,
        NgxEchartsDirective
    ],
    providers: [
        provideEchartsCore({ echarts })
    ],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProfilePage {
    private _store = inject(Store);
    private _mobileService = inject(MobileService);
    private _titleService = inject(Title);
    private _route = inject(ActivatedRoute);
    private _router = inject(Router);
    private _destroyRef = inject(DestroyRef);
    private _dialog = inject(MatDialog);

    private _authUser$ = this._store.select(UserState.profile);
    private _$authUser = this._store.selectSignal(UserState.profile);
    public $userLoggedIn = this._store.selectSignal(UserState.userState);
    private _startEndDatesFilter$ = this._store.select(ProfileState.startEndDatesFilter);
    private _mechanicsOverview$ = this._store.selectSignal(ProfileState.mechanicsOverview);
    private _categoriesOverview$ = this._store.selectSignal(ProfileState.categoriesOverview);
    public $dateFilter = this._store.selectSignal(ProfileState.selectors.dateFilter);
    public $queryParamMonth = this._store.selectSignal(ProfileState.selectors.month);
    public $selectedDateLabel = this._store.selectSignal(ProfileState.selectedDateLabel);
    public $sessionPlays = this._store.selectSignal(ProfileState.selectors.sessionPlays);
    public $totalSessionPlaysCount = this._store.selectSignal(ProfileState.selectors.totalSessionPlaysCount);
    public $totalPlaysByFilter = this._store.selectSignal(ProfileState.totalPlaysByFilter);
    public $groupedSessionPlays = this._store.selectSignal(ProfileState.groupedSessionPlays);
    public $winningRate = this._store.selectSignal(ProfileState.winningRate);
    public $expansionPlaysStats = this._store.selectSignal(ProfileState.expansionPlaysStats);
    public $hIndex = this._store.selectSignal(ProfileState.hIndex);

    protected userProfile: IProfile;
    protected eDateFilter = EDateFilter;
    protected _queryFilterDate$: Observable<EDateFilter>;
    protected _queryMonth$: Observable<string | null>;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    protected dialogRef!: MatDialogRef<DateFilterDialog, any>;
    private _lastFetchedGameIds = '';

    protected $radarMechanics: Signal<EChartsCoreOption> = computed(() => {
        const mechanicsOverview = this._mechanicsOverview$();

        if (mechanicsOverview.length === 0) {
            return {};
        }

        const maxCount = Math.max(...mechanicsOverview.map(m => m.max));

        return {
            tooltip: {
                trigger: 'item'
            },
            legend: {
                data: ['Mechanics'],
                top: '0',
                textStyle: {
                    color: '#fff'
                }
            },
            radar: {
                indicator: mechanicsOverview.map(m => ({
                    name: m.name,
                    min: 0,
                    max: getNiceMax(maxCount, 4)
                })),
                axisName: {
                    color: '#fff',
                    formatter: (value: string) => wrapLabel(value)
                },
                center: ['50%', '55%'],
                radius: '65%',
                splitNumber: 4,
                splitArea: {
                    areaStyle: {
                        color: ['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.1)'],
                        shadowColor: 'rgba(0, 0, 0, 0.3)',
                        shadowBlur: 10
                    }
                },
                axisLine: {
                    lineStyle: {
                        color: 'rgba(255, 255, 255, 0.2)'
                    }
                },
                splitLine: {
                    lineStyle: {
                        color: 'rgba(255, 255, 255, 0.2)'
                    }
                }
            },
            series: [
                {
                    name: 'Mechanics',
                    type: 'radar',
                    lineStyle: {
                        color: '#c00100',
                        width: 2
                    },
                    itemStyle: {
                        color: '#c00100'
                    },
                    areaStyle: {
                        color: 'rgba(192, 1, 0, 0.3)'
                    },
                    symbol: 'circle',
                    symbolSize: 4,
                    data: [
                        {
                            value: mechanicsOverview.map(m => m.max),
                            name: 'Mechanics'
                        }
                    ]
                }
            ]
        };
    });

    protected $radarCategories: Signal<EChartsCoreOption> = computed(() => {
        const categoriesOverview = this._categoriesOverview$();

        if (categoriesOverview.length === 0) {
            return {};
        }

        const maxCount = Math.max(...categoriesOverview.map(m => m.max));

        return {
            tooltip: {
                trigger: 'item'
            },
            legend: {
                data: ['Categories'],
                top: '0',
                textStyle: {
                    color: '#fff'
                }
            },
            radar: {
                indicator: categoriesOverview.map(m => ({
                    name: m.name,
                    min: 0,
                    max: getNiceMax(maxCount, 4)
                })),
                axisName: {
                    color: '#eee',
                    formatter: (value: string) => wrapLabel(value)
                },
                center: ['50%', '55%'],  // shift down slightly to make room for legend/title
                radius: '65%',
                splitNumber: 4,
                splitArea: {
                    areaStyle: {
                        color: ['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.1)'],
                        shadowColor: 'rgba(0, 0, 0, 0.3)',
                        shadowBlur: 10
                    }
                },
                axisLine: {
                    lineStyle: {
                        color: 'rgba(255, 255, 255, 0.2)'
                    }
                },
                splitLine: {
                    lineStyle: {
                        color: 'rgba(255, 255, 255, 0.2)'
                    }
                }
            },
            series: [
                {
                    name: 'Categories',
                    type: 'radar',
                    lineStyle: {
                        color: '#c00100',
                        width: 2
                    },
                    itemStyle: {
                        color: '#c00100'
                    },
                    areaStyle: {
                        color: 'rgba(192, 1, 0, 0.3)'  // semi-transparent fill
                    },
                    symbol: 'circle',
                    symbolSize: 4,
                    data: [
                        {
                            value: categoriesOverview.map(m => m.max),
                            name: 'Categories'
                        }
                    ]
                }
            ]
        };
    });

    protected $barExpansionStats: Signal<EChartsCoreOption> = computed(() => {
        const stats = this.$expansionPlaysStats();

        if (!stats || stats.total === 0) {
            return {};
        }

        const expansionCount = stats.count;
        const baseCount = stats.total - stats.count;

        const expansionPct = (expansionCount / stats.total) * 100;
        const basePct = (baseCount / stats.total) * 100;

        return {
            title: {
                text: 'Expansion Usage',
                subtext: `${Math.round(expansionPct)}% of plays include expansions`,
                left: 'left',
                top: 0,
                textStyle: {
                    color: '#fff',
                    fontSize: 13
                },
                subtextStyle: {
                    color: '#aaa',
                    fontSize: 10
                }
            },

            legend: {
                data: [
                    { name: 'Base', itemStyle: { color: 'rgba(255,255,255,0.35)' } },
                    { name: 'Expansions', itemStyle: { color: '#ff6b6b' } }
                ],
                right: 0,
                top: 2,
                textStyle: {
                    color: '#ccc',
                    fontSize: 10
                },
                itemWidth: 10,
                itemHeight: 10
            },

            tooltip: {
                trigger: 'item',
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                formatter: (params: any) => {
                    const pct = Math.round((params.value / stats.total) * 100);
                    return `<strong>${params.seriesName}</strong><br/>${params.value} plays (${pct}%)`;
                }
            },

            grid: {
                left: '2%',
                right: '2%',
                top: 50,
                bottom: 0,
                height: 20,
                containLabel: false
            },

            xAxis: {
                type: 'value',
                min: 0,
                max: stats.total,
                alignTicks: false,
                axisLabel: { show: false },
                splitLine: { show: false },
                axisTick: { show: false },
                axisLine: { show: false }
            },

            yAxis: {
                type: 'category',
                data: [''],
                axisTick: { show: false },
                axisLine: { show: false },
                axisLabel: { show: false }
            },

            series: [
                {
                    name: 'Base',
                    type: 'bar',
                    stack: 'total',
                    barWidth: 20,
                    data: [baseCount],
                    itemStyle: {
                        color: 'rgba(255,255,255,0.35)',
                        borderRadius: [4, 0, 0, 4]
                    },
                    label: {
                        show: basePct > 12,
                        position: 'inside',
                        color: '#fff',
                        fontSize: 10,
                        formatter: () => `Base  ${Math.round(basePct)}%`
                    }
                },
                {
                    name: 'Expansions',
                    type: 'bar',
                    stack: 'total',
                    barWidth: 20,
                    data: [expansionCount],
                    itemStyle: {
                        color: '#ff6b6b',
                        borderRadius: [0, 4, 4, 0]
                    },
                    label: {
                        show: expansionPct > 12,
                        position: 'inside',
                        color: '#fff',
                        fontSize: 10,
                        formatter: () => `Expansions  ${Math.round(expansionPct)}%`
                    }
                }
            ]
        };
    });

    constructor() {
        this.userProfile = this._route.snapshot.data['profile'];

        this._titleService.setTitle(`${this.userProfile.displayName}'s Board Game Stats`);

        // ?filter=month&month=january-2026
        this._queryFilterDate$ = this._route.queryParams.pipe(
            map((params) => params['filter']),
            shareReplay({ bufferSize: 1, refCount: true })
        );

        this._queryMonth$ = this._route.queryParams.pipe(
            map((params) => params['month']),
            shareReplay({ bufferSize: 1, refCount: true })
        );

        combineLatest([this._queryFilterDate$, this._queryMonth$]).pipe(
            take(1),
            takeUntilDestroyed(this._destroyRef)
        ).subscribe(([filter, month]) => {
            this._store.dispatch(new SetDateFilter(
                filter ? filter as EDateFilter : EDateFilter.SEVEN_DAYS,
                month ? month : undefined
            ));
        });

        this._startEndDatesFilter$.pipe(
            withLatestFrom(this._authUser$),
            takeUntilDestroyed(this._destroyRef)
        ).subscribe(([dates, authUser]) => {
            this._store.dispatch([
                new FetchSessionPlays(authUser?.uid as string, dates),
                new FetchTotalSessionPlaysCount(authUser?.uid as string)
            ]);
        });

        effect(() => {
            const gameIds = [...new Set(
                (this.$sessionPlays() ?? []).map((p) => p.gameId).filter(Boolean)
            )] as string[];

            const gameIdsStr = gameIds.sort().join(',');

            if (gameIds.length && gameIdsStr !== this._lastFetchedGameIds) {
                this._lastFetchedGameIds = gameIdsStr;
                untracked(() => {
                    this._store.dispatch(new FetchVariantsForGame(gameIds));
                });
            }
        });
    }

    protected openDateFilterDialog(enterAnimationDuration: string, exitAnimationDuration: string) {
        this.dialogRef = this._dialog.open(DateFilterDialog, {
            width: '375px',
            disableClose: true,
            data: {
                dateFilter: this.$dateFilter(),
                month: this.$queryParamMonth()
            },
            enterAnimationDuration,
            exitAnimationDuration,
        });

        this.dialogRef.afterClosed().subscribe(result => {
            if (result) {
                const queryParams: { filter: string; month?: string | null } = {
                    filter: result.filter
                };

                if (result.filter === EDateFilter.MONTH && result.month) {
                    const date = new Date(result.month);
                    const monthName = date.toLocaleString('default', { month: 'long' }).toLowerCase();
                    const year = date.getFullYear();
                    queryParams.month = `${monthName}-${year}`;
                } else {
                    queryParams.month = null;
                }

                this._store.dispatch(new SetDateFilter(result.filter, queryParams.month || undefined));

                this._router.navigate(['/', 'profile', this._$authUser()?.uid], {
                    queryParams,
                    queryParamsHandling: 'merge'
                });
            }
        });
    }

    protected shareClick() {
        const queryParams = this._route.snapshot.queryParams;
        const queryString = Object.keys(queryParams).length > 0
            ? '?' + new URLSearchParams(queryParams).toString()
            : '';
        const url = `${environment.domainApi}profile/${this.userProfile.uid}${queryString}`;

        const isOwnProfile = this._$authUser()?.uid === this.userProfile.uid;
        const title = isOwnProfile ? 'My MeepleIt Stats' : `${this.userProfile.displayName}'s MeepleIt Stats`;
        const message = `${isOwnProfile ? 'Check out my' : `Check out ${this.userProfile.displayName}'s`} board game stats for the ${this.$selectedDateLabel()}!`;

        if (navigator.share && this._mobileService.isMobile()) {
            navigator.share({
                title,
                text: message,
                url,
            })
                .then(() => console.log('Successful share'))
                .catch(error => console.error('Error sharing:', error));
        } else {
            this._dialog.open(SocialShareDialogComponent, {
                width: '600px',
                data: {
                    title: `Share ${title}`,
                    message,
                    url,
                }
            });
        }
    }

    protected handleItem(gameId: string) {
        this._router.navigate(['/', 'game-profile', gameId, this._$authUser()?.uid]);
    }
}
