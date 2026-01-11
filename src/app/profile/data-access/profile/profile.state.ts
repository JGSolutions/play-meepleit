import { Action, createPropertySelectors, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { LogPlayService } from '../../../shared/services/log-play.service';
import { FetchPlays } from './profile.actions';
import { profileStateDefaults } from './profile.utils';
import { ProfileStateModel } from './profile.types';


@SelectorOptions({ injectContainerState: false })
@State<ProfileStateModel>({
    name: profileStateDefaults.sliceName,
    defaults: profileStateDefaults.defaults
})
@Injectable()
export class ListPlaysState {
    private _logPlayService = inject(LogPlayService);

    public static selectors = createPropertySelectors<ProfileStateModel>(ListPlaysState);

    @Action(FetchPlays)
    async fetchPlays(ctx: StateContext<ProfileStateModel>, { authUserId }: FetchPlays) {
        const plays = await this._logPlayService.fetchLogPlays(authUserId);

        return ctx.patchState({
            plays,
        });
    }
}
