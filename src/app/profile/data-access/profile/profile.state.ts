import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { LogPlayService } from '../../../shared/services/log-play.service';
import { FetchSessionPlays, SetDateFilter } from './profile.actions';
import { profileStateDefaults } from './profile.utils';
import { IStartEndDateFilter, ProfileStateModel } from './profile.types';
import { previousDays, previousMonth } from '../../../shared/utils/date.utls';


@SelectorOptions({ injectContainerState: false })
@State<ProfileStateModel>({
    name: profileStateDefaults.sliceName,
    defaults: profileStateDefaults.defaults
})
@Injectable()
export class ProfileState {
    private _logPlayService = inject(LogPlayService);

    public static selectors = createPropertySelectors<ProfileStateModel>(ProfileState);

    @Selector([ProfileState.selectors.dateFilter])
    static startEndDatesFilter(dateFilter: string): IStartEndDateFilter {
        let dates: IStartEndDateFilter = {
            start: new Date('2000-01-01'),
            end: new Date()
        };

        switch(dateFilter) {
        case '7':
            dates = previousDays(7);
            break;
        case '14':
            dates = previousDays(14);
            break;
        case '28':
            dates = previousDays(28);
            break;
        case 'month':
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
        const plays = await this._logPlayService.getPlaySessionsForUser(authUserId, dates);
        console.log(plays);
        return ctx.patchState({
            plays,
        });
    }
}
