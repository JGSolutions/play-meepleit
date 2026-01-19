import { Action, createPropertySelectors, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { SessionPlaysService } from '../../../shared/services/session-plays.service';

import { ViewPlayStateModel } from './view-play.types';
import { viewPlayStateDefaults } from './view-play.utils';
import { FetchPlay } from './view-play.actions';

@SelectorOptions({ injectContainerState: false })
@State<ViewPlayStateModel>({
    name: viewPlayStateDefaults.sliceName,
    defaults: viewPlayStateDefaults.defaults
})
@Injectable()
export class ViewPlayState {
    private _sessionPlayService = inject(SessionPlaysService);

    public static selectors = createPropertySelectors<ViewPlayStateModel>(ViewPlayState);

    @Action(FetchPlay)
    async fetchPlay(ctx: StateContext<ViewPlayStateModel>, { id }: FetchPlay) {
        const play = await this._sessionPlayService.getSessionPlayForId(id);
        console.log(play);
        return ctx.patchState({
            sessionPlay: undefined,
        });
    }
}
