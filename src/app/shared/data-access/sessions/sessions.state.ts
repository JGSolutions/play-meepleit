import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { patch } from '@ngxs/store/operators';
import { SessionPlaysService } from '../../services/session-plays.service';
import { sessionsStateDefaults } from './sessions.utils';
import { ISession, SessionsStateModel } from './sessions.types';
import { FetchSessionsForGame, FetchSessionsForUser, UpdateSession } from './sessions.actions';

@SelectorOptions({ injectContainerState: false })
@State<SessionsStateModel>({
    name: sessionsStateDefaults.sliceName,
    defaults: sessionsStateDefaults.defaults,
})
@Injectable()
export class SessionsState {
    private readonly _sessionPlaysService = inject(SessionPlaysService);

    public static selectors = createPropertySelectors<SessionsStateModel>(SessionsState);

    @Selector([SessionsState.selectors.sessions])
    static sessionsByGameId(sessions: ISession[] | undefined): Record<string, ISession[]> {
        if (!sessions?.length) {
            return {};
        }

        return sessions.reduce<Record<string, ISession[]>>((acc, session) => {
            const { gameId } = session;
            if (!gameId) {
                return acc;
            }
            if (!acc[gameId]) {
                acc[gameId] = [];
            }
            acc[gameId].push(session);
            return acc;
        }, {});
    }

    @Selector([SessionsState.sessionsByGameId])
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

    @Action(FetchSessionsForUser)
    async fetchSessionsForUser(
        ctx: StateContext<SessionsStateModel>,
        { authUserId }: FetchSessionsForUser,
    ) {
        if (ctx.getState().sessions !== undefined) {
            return;
        }

        const sessions = await this._sessionPlaysService.fetchSessionsPlays(authUserId);

        return ctx.setState(
            patch<SessionsStateModel>({
                sessions,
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
