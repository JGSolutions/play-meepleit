import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { SessionPlaysService } from '../../../shared/services/session-plays.service';
import { FetchSessionPlays, FetchTotalSessionPlaysCount, SetDateFilter } from './profile.actions';
import { profileStateDefaults } from './profile.utils';
import { EDateFilter, IStartEndDateFilter, ProfileStateModel } from './profile.types';
import { previousDays, previousMonth } from '../../../shared/utils/date.utls';
import { ILogPlay } from '../../../shared/types/plays.types';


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
    static totalPlaysByFilter(sessionPlays: ILogPlay[] | undefined): number {
        return sessionPlays?.length || 0;
    }

    @Selector([ProfileState.selectors.dateFilter])
    static startEndDatesFilter(dateFilter: string): IStartEndDateFilter {
        let dates: IStartEndDateFilter = {
            start: new Date('2000-01-01'),
            end: new Date()
        };

        switch(dateFilter) {
        case EDateFilter.SEVEN_DAYS:
            dates = previousDays(7);
            break;
        case EDateFilter.TWENTY_EIGHT_DAYS:
            dates = previousDays(28);
            break;
        case EDateFilter.LAST_MONTH:
            dates = previousMonth();
            break;
        }

        return dates;
    }

    @Action(SetDateFilter)
    _setDateFilter(ctx: StateContext<ProfileStateModel>, { filter }: SetDateFilter) {
        return ctx.patchState({
            dateFilter: filter
        });
    }

    @Action(FetchSessionPlays)
    async fetchSessionPlays(ctx: StateContext<ProfileStateModel>, { authUserId, dates }: FetchSessionPlays) {
        const plays = await this._sessionPlayService.getPlaySessionsForUser(authUserId, dates);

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
