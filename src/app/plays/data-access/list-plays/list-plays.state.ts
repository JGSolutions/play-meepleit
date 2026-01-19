import { Action, createPropertySelectors, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { SessionPlaysService } from '../../../shared/services/session-plays.service';
import { ListPlaysStateModel } from './list-plays.types';
import { FetchPlays } from './list-plays.actions';
import { listPlaysStateDefaults } from './list-plays.utils';

@SelectorOptions({ injectContainerState: false })
@State<ListPlaysStateModel>({
    name: listPlaysStateDefaults.sliceName,
    defaults: listPlaysStateDefaults.defaults
})
@Injectable()
export class ListPlaysState {
    private _sessionPlayService = inject(SessionPlaysService);

    public static selectors = createPropertySelectors<ListPlaysStateModel>(ListPlaysState);

    @Action(FetchPlays)
    async fetchPlays(ctx: StateContext<ListPlaysStateModel>, { authUserId }: FetchPlays) {
        const plays = await this._sessionPlayService.fetchSessionsPlays(authUserId);

        return ctx.patchState({
            plays,
        });
    }
}
