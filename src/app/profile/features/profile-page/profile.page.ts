import { Component, computed, DestroyRef, inject, Signal } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink, RouterModule } from '@angular/router';
import { UserState } from '../../../shared/data-access/user/user.state';
import { IProfile } from '../../../shared/data-access/user/user.types';
import { StatCardComponent } from '../../ui/stat-card/stat-card';
import { ProfileState } from '../../data-access/profile/profile.state';
import { EDateFilter } from '../../data-access/profile/profile.types';
import { FetchSessionPlays, FetchTotalSessionPlaysCount, SetDateFilter } from '../../data-access/profile/profile.actions';
import { combineLatest, map, Observable, shareReplay, take, withLatestFrom } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { GameItem } from '../../../shared/ui/game-item/game-item';
import { LogoComponent } from '../../../shared/ui/logo/logo';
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
        StatCardComponent,
        GameItem,
        CollapsibleToolbarDirective,
        LogoComponent,
        NgxEchartsDirective
    ],
    providers: [
        provideEchartsCore({ echarts })
    ]
})
export class ProfilePage {
    private _store = inject(Store);
    private _titleService = inject(Title);
    private _route = inject(ActivatedRoute);
    private _router = inject(Router);
    private _destroyRef = inject(DestroyRef);
    private _dialog = inject(MatDialog);

    private _authUser$ = this._store.select(UserState.profile);
    public $userLoggedIn = this._store.selectSignal(UserState.userState);
    private _$authUser = this._store.selectSignal(UserState.profile);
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
    public $hIndex = this._store.selectSignal(ProfileState.hIndex);

    protected userProfile: IProfile;
    protected eDateFilter = EDateFilter;
    protected _queryFilterDate$: Observable<EDateFilter>;
    protected _queryMonth$: Observable<string | null>;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    protected dialogRef!: MatDialogRef<DateFilterDialog, any>;

    protected $radarMechanics: Signal<EChartsCoreOption> = computed(() => {
        const mechanicsOverview = this._mechanicsOverview$();

        if (mechanicsOverview.length === 0) {
            return {};
        }

        // Find the highest count across all mechanics
        const maxCount = Math.max(...mechanicsOverview.map(m => m.max));

        return {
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
                    max: maxCount  // Use the same max for all axes
                })),
                axisName: {
                    color: '#fff'
                },
                center: ['50%', '50%'],
                radius: '60%',  // Reduce radius to make room for labels
                // shape: 'polygon',
                splitArea: {
                    show: false  // Remove the grey background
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
                    data: [
                        {
                            value: mechanicsOverview.map(m => m.max),  // Actual counts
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

        // Find the highest count across all categories
        const maxCount = Math.max(...categoriesOverview.map(m => m.max));

        return {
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
                    max: maxCount  // Use the same max for all axes
                })),
                axisName: {
                    color: '#fff'
                },
                center: ['50%', '50%'],
                radius: '60%',  // Reduce radius to make room for labels
                // shape: 'polygon',
                splitArea: {
                    show: false  // Remove the grey background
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
                    data: [
                        {
                            value: categoriesOverview.map(m => m.max),  // Actual counts
                            name: 'Categories'
                        }
                    ]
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

        // this._mechanicsOverview$.pipe(
        //     takeUntilDestroyed(this._destroyRef)
        // ).subscribe((mechanicsOverview) => {
        //     console.log(mechanicsOverview);
        // });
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
}
