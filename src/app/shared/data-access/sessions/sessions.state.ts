import { Action, createPropertySelectors, createSelector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { patch } from '@ngxs/store/operators';
import { SessionPlaysService } from '../../services/session-plays.service';
import { sessionsStateDefaults } from './sessions.utils';
import { SessionsStateModel } from './sessions.types';
import { FetchSessionsForGame } from './sessions.actions';

@SelectorOptions({ injectContainerState: false })
@State<SessionsStateModel>({
    name: sessionsStateDefaults.sliceName,
    defaults: sessionsStateDefaults.defaults,
})
@Injectable()
export class SessionsState {
    private readonly _sessionPlaysService = inject(SessionPlaysService);

    public static selectors = createPropertySelectors<SessionsStateModel>(SessionsState);

    static sessionsForGame(gameId: string) {
        return createSelector(
            [SessionsState],
            (state: SessionsStateModel) => state.sessionsByGameId[gameId],
        );
    }

    @Action(FetchSessionsForGame)
    async fetchSessionsForGame(
        ctx: StateContext<SessionsStateModel>,
        { authUserId, gameId }: FetchSessionsForGame,
    ) {
        if (Object.prototype.hasOwnProperty.call(ctx.getState().sessionsByGameId, gameId)) {
            return;
        }

        const plays = await this._sessionPlaysService.fetchSessionsPlaysForGame(authUserId, gameId);

        return ctx.setState(
            patch<SessionsStateModel>({
                sessionsByGameId: patch({
                    [gameId]: plays,
                }),
            }),
        );
    }
}
