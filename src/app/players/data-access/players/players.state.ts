import { Action, createPropertySelectors, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { PlayersStateModel } from './players.types';
import {
    AddPlayer,
    DeletePlayer,
    FetchPlayers,
    ResetPlayersState,
    SetPlayers,
    UpdatePlayer,
} from './players.actions';
import { playersStateDefaults } from './players.utils';
import { PlayersService } from './players.service';

@SelectorOptions({ injectContainerState: false })
@State<PlayersStateModel>({
    name: playersStateDefaults.sliceName,
    defaults: playersStateDefaults.defaults,
})
@Injectable()
export class PlayersState {
    private _playersService = inject(PlayersService);

    public static selectors = createPropertySelectors<PlayersStateModel>(PlayersState);

    @Action(FetchPlayers)
    async fetchPlayers(ctx: StateContext<PlayersStateModel>, { ownerUid }: FetchPlayers) {
        const players = await this._playersService.getPlayersForUid(ownerUid);
        return ctx.patchState({ players });
    }

    @Action(AddPlayer)
    async addPlayer(ctx: StateContext<PlayersStateModel>, { ownerUid, name }: AddPlayer) {
        const created = await this._playersService.addPlayer(ownerUid, name);
        const current = ctx.getState().players ?? [];
        return ctx.patchState({ players: [...current, created] });
    }

    @Action(UpdatePlayer)
    async updatePlayer(ctx: StateContext<PlayersStateModel>, { ownerUid, playerId, name }: UpdatePlayer) {
        const updated = await this._playersService.updatePlayerName(ownerUid, playerId, name);
        const current = ctx.getState().players ?? [];
        const players = current.map((p) =>
            p.uid === playerId ? { ...p, playerName: updated.playerName } : p,
        );
        return ctx.patchState({ players });
    }

    @Action(DeletePlayer)
    async deletePlayer(ctx: StateContext<PlayersStateModel>, { ownerUid, playerIds }: DeletePlayer) {
        if (playerIds.length === 0) return;

        await this._playersService.deletePlayer(ownerUid, playerIds);
        const remove = new Set(playerIds);
        const current = ctx.getState().players ?? [];
        return ctx.patchState({ players: current.filter((p) => !remove.has(p.uid)) });
    }

    @Action(SetPlayers)
    setPlayers(ctx: StateContext<PlayersStateModel>, { players }: SetPlayers) {
        return ctx.patchState({ players });
    }

    @Action(ResetPlayersState)
    resetPlayersState(ctx: StateContext<PlayersStateModel>) {
        return ctx.setState(playersStateDefaults.defaults);
    }
}
