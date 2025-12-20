import { Action, createPropertySelectors, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { LogPlayService } from '../../../shared/services/log-play.service';
import { ListPlaysStateModel } from './list-plays.types';
import { FetchPlays } from './list-plays.actions';
import { listPlaysStateDefaults } from './list-play.utils';

@SelectorOptions({ injectContainerState: false })
@State<ListPlaysStateModel>({
    name: listPlaysStateDefaults.sliceName,
    defaults: listPlaysStateDefaults.defaults
})
@Injectable()
export class ListPlaysState {
    private _logPlayService = inject(LogPlayService);

    public static selectors = createPropertySelectors<ListPlaysStateModel>(ListPlaysState);

    @Action(FetchPlays)
    async fetchPlays(ctx: StateContext<ListPlaysStateModel>, { authUserId }: FetchPlays) {
        const plays = await this._logPlayService.fetchLogPlays(authUserId);

        return ctx.patchState({
            plays,
        });

        // return this._logPlayService.fetchLogPlays(authUserId).pipe(
        //     tap((results) => {
        //         return ctx.patchState({
        //             plays: results,
        //         });
        //     })
        // );
    }
}
