import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { patch } from '@ngxs/store/operators';
import { SessionPlaysService } from '../../services/session-plays.service';
import { sessionsStateDefaults } from './sessions.utils';
import { ISession, SessionsStateModel } from './sessions.types';
import { FetchSessionsForGame, UpdateSession } from './sessions.actions';

@SelectorOptions({ injectContainerState: false })
@State<SessionsStateModel>({
    name: sessionsStateDefaults.sliceName,
    defaults: sessionsStateDefaults.defaults,
})
@Injectable()
export class SessionsState {
    private readonly _sessionPlaysService = inject(SessionPlaysService);

    public static selectors = createPropertySelectors<SessionsStateModel>(SessionsState);

    @Selector([SessionsState.selectors.sessionsByGameId])
    static getSessionsForGame(
        sessionsByGameId: Record<string, ISession[]> | undefined,
    ): (gameId: string) => ISession[] | undefined {
        return (gameId: string) => sessionsByGameId?.[gameId];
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

    @Action(UpdateSession)
    updateSession(ctx: StateContext<SessionsStateModel>, { session }: UpdateSession) {
        const { id, gameId } = session;
        if (!id) {
            return;
        }

        const sessions = ctx.getState().sessionsByGameId[gameId];
        if (!sessions?.length) {
            return;
        }

        const index = sessions.findIndex((s) => s.id === id);
        if (index === -1) {
            return;
        }

        const nextSessions = [...sessions];
        nextSessions[index] = { ...sessions[index], ...session };

        return ctx.setState(
            patch<SessionsStateModel>({
                sessionsByGameId: patch({
                    [gameId]: nextSessions,
                }),
            }),
        );
    }
}
