import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { SessionPlaysService } from '../../../shared/services/session-plays.service';
import { FetchSessionPlays, FetchTotalSessionPlaysCount, SetDateFilter } from './profile.actions';
import { profileStateDefaults } from './profile.utils';
import { EDateFilter, IGroupedSessionsPlays, IStartEndDateFilter, ProfileStateModel } from './profile.types';
import { fetchDataForMonth, formatMonthYearLabel, getCurrentMonth, getDaysInCurrentMonth, parseMonthFilter, previousDays } from '../../../shared/utils/date.utls';
import { groupBy as _groupBy, map as _map, orderBy as _orderBy, sumBy as _sumBy, keyBy as _keyBy } from 'lodash';
import { calculateHIndex } from '../../../shared/utils/stats.utils';
import { VariantState } from '../../../shared/data-access/variants/variant.state';
import { EVariantSource, EVariantType, IVariant } from '../../../shared/data-access/variants/variant.types';
import { UserState } from '../../../shared/data-access/user/user.state';
import { IProfile, IUser } from '../../../shared/data-access/user/user.types';
import { ISession, IOutcome, IPlayer } from '../../../shared/data-access/sessions/sessions.types';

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
    static mechanicsOverview(sessionPlays: ISession[] | undefined): { name: string; max: number }[] {
        if (!sessionPlays) {
            return [];
        }

        const allMechanics = sessionPlays.flatMap(play => play.mechanics || []);

        const mechanicCounts = allMechanics.reduce((acc, mechanic) => {
            acc[mechanic] = (acc[mechanic] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return (Object.entries(mechanicCounts) as [string, number][])
            .sort((a, b) => b[1] - a[1])
            .slice(0, 7)
            .map(([name, max]) => ({ name, max }));
    }

    @Selector([ProfileState.selectors.sessionPlays])
    static categoriesOverview(sessionPlays: ISession[] | undefined): { name: string; max: number }[] {
        if (!sessionPlays) {
            return [];
        }

        const allCategories = sessionPlays.flatMap(play => play.categories || []);

        const categoryCounts = allCategories.reduce((acc, category) => {
            acc[category] = (acc[category] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return (Object.entries(categoryCounts) as [string, number][])
            .sort((a, b) => b[1] - a[1])
            .slice(0, 7)
            .map(([name, max]) => ({ name, max }));
    }

    @Selector([ProfileState.selectors.sessionPlays])
    static totalPlaysByFilter(sessionPlays: ISession[] | undefined): number {
        return sessionPlays?.length || 0;
    }

    @Selector([
        ProfileState.selectors.sessionPlays,
        UserState.userState,
        UserState.profile
    ])
    static groupedSessionPlays(
        sessionPlays: ISession[] | undefined,
        userState: IUser | null | undefined,
        profile: IProfile | undefined,
    ): IGroupedSessionsPlays[] | undefined {
        if (!sessionPlays) {
            return;
        }

        const uid = profile?.uid ?? userState?.uid;

        const groupedPlays = _map(_groupBy(sessionPlays, 'gameId'), group => ({
            id: group[0].gameId,
            game: group[0].gameName,
            gameImage: group[0].gameImage,
            totalWins: _sumBy(group, e => e.players?.find((p: IPlayer) => p.uid === uid)?.outcome === IOutcome.WIN ? 1 : 0),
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

    @Selector([ProfileState.selectors.sessionPlays,
        UserState.userState,
        UserState.profile
    ])
    static winningRate(
        sessionPlays: ISession[] | undefined,
        userState: IUser | null | undefined,
        profile: IProfile | undefined,
    ): number {
        if (!sessionPlays || sessionPlays.length === 0) {
            return 0;
        }

        const uid = profile?.uid ?? userState?.uid;

        return Math.round((_sumBy(sessionPlays, e => e.players?.find((p: IPlayer) => p.uid === uid)?.outcome === IOutcome.WIN ? 1 : 0) / sessionPlays.length) * 10) / 10;
    }

    @Selector([
        ProfileState.selectors.sessionPlays,
        VariantState.getVariantsForGame
    ])
    static expansionPlaysStats(
        sessionPlays: ISession[] | undefined,
        getVariantsForGame: (gameId: string, type?: EVariantType, source?: EVariantSource) => IVariant[] | undefined
    ): { percentage: number; count: number; total: number } {
        const total = sessionPlays?.length || 0;
        const expansionPlays = sessionPlays?.filter(play => {
            if (!play.variantComponents || play.variantComponents.length === 0) {
                return false;
            }

            const expansionsForGame = getVariantsForGame(
                play.gameId,
                EVariantType.MODULE,
                EVariantSource.EXPANSION
            );
            const expansions = _keyBy(expansionsForGame || [], (v: IVariant) => v.docId);

            return play.variantComponents.some((v: string) => expansions[v]);
        }) || [];
        const count = expansionPlays.length;
        const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

        return { percentage, count, total };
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

        const days = getDaysInCurrentMonth();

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
        case EDateFilter.CURRENT_MONTH:
            dates = previousDays(days);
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
        const currentMonth = getCurrentMonth();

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
        case EDateFilter.CURRENT_MONTH:
            dateLabel = `${currentMonth} so far`;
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
