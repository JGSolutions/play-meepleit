import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { SessionPlaysService } from '../../../shared/services/session-plays.service';
import { FetchSessionPlays, FetchTotalSessionPlaysCount, SetDateFilter } from './profile.actions';
import { profileStateDefaults } from './profile.utils';
import { EDateFilter, IGroupedSessionsPlays, IStartEndDateFilter, ProfileStateModel } from './profile.types';
import { fetchDataForMonth, formatMonthYearLabel, parseMonthFilter, previousDays } from '../../../shared/utils/date.utls';
import { ILogPlay, IOutcome } from '../../../shared/types/plays.types';
import { groupBy as _groupBy, map as _map, orderBy as _orderBy, sumBy as _sumBy } from 'lodash';
import { calculateHIndex } from '../../../shared/utils/stats.utils';

@SelectorOptions({ injectContainerState: false })
@State<ProfileStateModel>({
    name: profileStateDefaults.sliceName,
    defaults: profileStateDefaults.defaults
})
@Injectable()
export class ProfileState {
    private _sessionPlayService = inject(SessionPlaysService);

    public static selectors = createPropertySelectors<ProfileStateModel>(ProfileState);

    @Selector([ProfileState.selectors.sessionPlays])
    static mechanicsOverview(sessionPlays: ILogPlay[] | undefined): string[] {
        if (!sessionPlays) {
            return [];
        }

        const allMechanics = sessionPlays.flatMap(play => play.mechanics || []);

        // Count occurrences of each mechanic
        const mechanicCounts = allMechanics.reduce((acc, mechanic) => {
            acc[mechanic] = (acc[mechanic] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        // Sort by count descending and return top 10
        return Object.entries(mechanicCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([mechanic]) => mechanic);
    }

    @Selector([ProfileState.selectors.sessionPlays])
    static categoriesOverview(sessionPlays: ILogPlay[] | undefined): string[] {
        if (!sessionPlays) {
            return [];
        }

        const allCategories = sessionPlays.flatMap(play => play.categories || []);

        // Count occurrences of each category
        const categoryCounts = allCategories.reduce((acc, category) => {
            acc[category] = (acc[category] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        // Sort by count descending and return top 10
        return Object.entries(categoryCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([category]) => category);
    }

    @Selector([ProfileState.selectors.sessionPlays])
    static totalPlaysByFilter(sessionPlays: ILogPlay[] | undefined): number {
        return sessionPlays?.length || 0;
    }

    @Selector([ProfileState.selectors.sessionPlays])
    static groupedSessionPlays(sessionPlays: ILogPlay[] | undefined): IGroupedSessionsPlays[] | undefined {
        if (!sessionPlays) {
            return;
        }

        const groupedPlays = _map(_groupBy(sessionPlays, 'gameId'), group => ({
            id: group[0].gameId,
            game: group[0].gameName,
            gameImage: group[0].gameImage,
            totalWins: _sumBy(group, e => e.outcome === IOutcome.WIN ? 1 : 0),
            played: group.length,
            trackedDate: _orderBy(group, e => e?.loggedDate?.toDate(), ['desc'])[0].loggedDate
        }));

        return _orderBy(groupedPlays, e => e.played, ['desc']);
    }

    @Selector([ProfileState.groupedSessionPlays])
    static hIndex(groupedPlays: IGroupedSessionsPlays[] | undefined): number {
        if (!groupedPlays) {
            return 0;
        }

        return calculateHIndex(groupedPlays.map(group => group.played));
    }

    @Selector([ProfileState.selectors.sessionPlays])
    static winningRate(sessionPlays: ILogPlay[] | undefined): number {
        if (!sessionPlays || sessionPlays.length === 0) {
            return 0;
        }

        return Math.round((_sumBy(sessionPlays, e => e.outcome === IOutcome.WIN ? 1 : 0) / sessionPlays.length) * 10) / 10;
    }

    @Selector([
        ProfileState.selectors.dateFilter,
        ProfileState.selectors.month
    ])
    static startEndDatesFilter(dateFilter: string, month?: string): IStartEndDateFilter {
        let dates: IStartEndDateFilter = {
            start: new Date('2000-01-01'),
            end: new Date()
        };

        switch(dateFilter) {
        case EDateFilter.SEVEN_DAYS:
            dates = previousDays(7);
            break;
        case EDateFilter.FOURTEEN_DAYS:
            dates = previousDays(14);
            break;
        case EDateFilter.TWENTY_EIGHT_DAYS:
            dates = previousDays(28);
            break;
        case EDateFilter.LAST_3_MONTHS:
            dates = previousDays(90);
            break;
        case EDateFilter.LAST_6_MONTHS:
            dates = previousDays(180);
            break;
        case EDateFilter.MONTH: {
            if (!month) {
                break;
            }
            const parsedDates = parseMonthFilter(month);
            if (parsedDates.year && parsedDates.month) {
                dates = fetchDataForMonth(parsedDates.year, parsedDates.month);
            }
            break;
        }
        }

        return dates;
    }

    @Selector([
        ProfileState.selectors.dateFilter,
        ProfileState.selectors.month
    ])
    static selectedDateLabel(dateFilter: string, month?: string): string {
        let dateLabel = 'All';

        switch(dateFilter) {
        case EDateFilter.SEVEN_DAYS:
            dateLabel = 'Last 7 days';
            break;
        case EDateFilter.FOURTEEN_DAYS:
            dateLabel = 'Last 14 days';
            break;
        case EDateFilter.TWENTY_EIGHT_DAYS:
            dateLabel = 'Last 28 days';
            break;
        case EDateFilter.LAST_3_MONTHS:
            dateLabel = 'Last 3 months';
            break;
        case EDateFilter.LAST_6_MONTHS:
            dateLabel = 'Last 6 months';
            break;
        case EDateFilter.MONTH: {
            if (!month) {
                break;
            }
            dateLabel = formatMonthYearLabel(month);
            break;
        }
        }

        return dateLabel;
    }

    @Action(SetDateFilter)
    _setDateFilter(ctx: StateContext<ProfileStateModel>, { filter, month }: SetDateFilter) {
        return ctx.patchState({
            dateFilter: filter,
            month
        });
    }

    @Action(FetchSessionPlays)
    async fetchSessionPlays(ctx: StateContext<ProfileStateModel>, { authUserId, dates }: FetchSessionPlays) {
        const plays = await this._sessionPlayService.getSessionPlaysForUser(authUserId, dates);
        // console.log(plays);
        return ctx.patchState({
            sessionPlays: plays,
        });
    }

    @Action(FetchTotalSessionPlaysCount)
    async fetchTotalSessionPlaysCount(ctx: StateContext<ProfileStateModel>, { uid }: FetchTotalSessionPlaysCount) {
        const totalSessionPlaysCount = await this._sessionPlayService.getTotalSessionPlaysCount(uid);

        return ctx.patchState({
            totalSessionPlaysCount,
        });
    }
}
