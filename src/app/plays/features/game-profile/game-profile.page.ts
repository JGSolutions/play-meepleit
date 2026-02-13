import { Component, computed, DestroyRef, inject, Signal } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { UserState } from '../../../shared/data-access/user/user.state';
import { ListPlayItem } from '../../ui/list-play-item/game-item/list-play-item';
import { FetchAIFeedback, FetchPlaysForGame } from '../../data-access/game-profile/game-profile.actions';
import { GameProfileState } from '../../data-access/game-profile/game-profile.state';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IOutcome } from '../../../shared/types/plays.types';
import { StatCardComponent } from '../../../profile/ui/stat-card/stat-card';
import { SectionHero } from '../../ui/section-hero/section-hero';
import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';
import { EChartsCoreOption } from 'echarts/core';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { LineChart } from 'echarts/charts';
import { TooltipComponent } from 'echarts/components';

echarts.use([BarChart, GridComponent, CanvasRenderer, LineChart, TooltipComponent]);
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
        ListPlayItem,
        StatCardComponent,
        MatExpansionModule,
        SectionHero,
        NgxEchartsDirective
    ],
    providers: [
        provideEchartsCore({ echarts })
    ],
})
export class GameProfilePage {
    private _store = inject(Store);
    private _route = inject(ActivatedRoute);
    private _destroyRef = inject(DestroyRef);
    private _titleService = inject(Title);

    public $mostRecentPlays = this._store.selectSignal(GameProfileState.mostRecentPlays);
    public $plays = this._store.selectSignal(GameProfileState.selectors.plays);
    public $aiFeedback = this._store.selectSignal(GameProfileState.selectors.aiFeedback);
    public $gameDetails = this._store.selectSignal(GameProfileState.getGameDetails);
    public $dataScores = this._store.selectSignal(GameProfileState.dataScores);
    public $highestScore = this._store.selectSignal(GameProfileState.highestScore);
    public $lowestScore = this._store.selectSignal(GameProfileState.lowestScore);
    public $winPercentRate = this._store.selectSignal(GameProfileState.winPercentRate);
    public $authUser = this._store.selectSignal(UserState.userState);
    public outcome = IOutcome;

    protected $chartOption: Signal<EChartsCoreOption> = computed(() => {
        const data = this.$dataScores();

        const chartOption: EChartsCoreOption = {
            grid: {
                left: '0',      // Reduce left padding
                right: '3%',     // Reduce right padding
                top: '0',      // Adjust top if needed
                bottom: '5%',   // Adjust bottom for x-axis labels
                containLabel: true  // Ensures labels fit within the grid
            },
            xAxis: {
                type: 'category',
                data: data?.dates,
                axisLabel: {
                    rotate: 45, // Rotate labels if you have many plays
                    fontSize: 10
                },
            },
            yAxis: {
                type: 'value',
                name: 'Score',
                axisLabel: {
                    formatter: '{value}'
                },
                splitLine: {
                    show: true,  // Show horizontal grid lines
                    lineStyle: {
                        color: '#424242',  // Dark gray
                        width: 1,
                        type: 'solid'
                    }
                }
            },
            series: [
                {
                    name: 'Score',
                    data: data?.scores,
                    type: 'line',
                    smooth: true, // Makes the line curved
                    lineStyle: {
                        width: 3
                    },
                    itemStyle: {
                        color: '#c00100' // Material blue color
                    }
                }
            ],
            tooltip: {
                trigger: 'axis',
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                formatter: (params: any) => {
                    const param = params[0];
                    return `${param.name}<br/>Score: ${param.value}`;
                }
            }
        };

        return chartOption;
    });

    constructor() {
        this._titleService.setTitle(this.$gameDetails()?.gameName || 'Game Profile');

        this._route.paramMap.pipe(
            takeUntilDestroyed(this._destroyRef)
        ).subscribe((params) => {
            const gameId = params.get('gameId');

            if (gameId) {
                this._store.dispatch([
                    new FetchPlaysForGame(this.$authUser()?.uid || '', gameId),
                    new FetchAIFeedback(this.$authUser()?.uid || '', gameId),
                    // new FetchExpansionsForGame(gameId)
                ]);
            }
        });
    }
}
