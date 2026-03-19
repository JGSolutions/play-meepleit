import { Action, createPropertySelectors, SelectorOptions, State, StateContext } from '@ngxs/store';
import { Injectable } from '@angular/core';
import { PlayersStateModel } from './players.types';
import { ResetPlayersState, SetPlayers } from './players.actions';
import { playersStateDefaults } from './players.utils';

@SelectorOptions({ injectContainerState: false })
@State<PlayersStateModel>({
    name: playersStateDefaults.sliceName,
    defaults: playersStateDefaults.defaults,
})
@Injectable()
export class PlayersState {
    public static selectors = createPropertySelectors<PlayersStateModel>(PlayersState);

    @Action(SetPlayers)
    setPlayers(ctx: StateContext<PlayersStateModel>, { players }: SetPlayers) {
        return ctx.patchState({ players });
    }

    @Action(ResetPlayersState)
    resetPlayersState(ctx: StateContext<PlayersStateModel>) {
        return ctx.setState(playersStateDefaults.defaults);
    }
}
