import { Action, createPropertySelectors, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { SessionPlaysService } from '../../../shared/services/session-plays.service';

import { ViewPlayStateModel } from './view-play.types';
import { viewPlayStateDefaults } from './view-play.utils';
import { FetchPlay, SetSessionPlayByProperty } from './view-play.actions';
import { patch } from '@ngxs/store/operators';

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

        return ctx.patchState({
            sessionPlay: play,
        });
    }

    @Action(SetSessionPlayByProperty)
    async setSessionPlayByProperty(ctx: StateContext<ViewPlayStateModel>, { id, value, property }: SetSessionPlayByProperty) {
        await this._sessionPlayService.updateSessionPlay(id, {
            [property]: value
        });

        return ctx.setState(
            patch<ViewPlayStateModel>({
                sessionPlay: patch({
                    [property]: value,
                }),
            }),
        );
    }
}
