import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { SessionPlaysService } from '../../../shared/services/session-plays.service';
import { ListPlaysStateModel } from './list-plays.types';
import { FetchSessionPlayDraft } from './list-plays.actions';
import { listPlaysStateDefaults } from './list-plays.utils';
import { ISession, IOutcome } from '../../../shared/data-access/sessions/sessions.types';
import { orderBy as _orderBy } from 'lodash';
import { SessionsState } from '../../../shared/data-access/sessions/sessions.state';
import { UserState } from '../../../shared/data-access/user/user.state';
import { IUser } from '../../../shared/data-access/user/user.types';

@SelectorOptions({ injectContainerState: false })
@State<ListPlaysStateModel>({
    name: listPlaysStateDefaults.sliceName,
    defaults: listPlaysStateDefaults.defaults
})
@Injectable()
export class ListPlaysState {
    private _sessionPlayService = inject(SessionPlaysService);

    public static selectors = createPropertySelectors<ListPlaysStateModel>(ListPlaysState);

    @Selector([ListPlaysState.selectors.sessionPlayDraft])
    static hasDraftSessionPlay(sessionPlayDraft: Partial<ISession> | undefined): boolean {
        return sessionPlayDraft?.isDraft || false;
    }

    @Selector([
        SessionsState.sessionsByGameId,
        UserState.userState
    ])
    static groupedSessionPlays(
        sessionsByGameId: Record<string, ISession[]>,
        userState: IUser | null | undefined
    ) {
        const uid = userState?.uid;

        const groupedPlays = Object.entries(sessionsByGameId).reduce((acc, [gameId, plays]) => {
            if (!plays?.length) {
                return acc;
            }

            const first = plays[0];
            let lastPlayedDate = first.loggedDate;
            let totalWins = 0;

            for (const play of plays) {
                if (play.players?.find((p) => p.uid === uid)?.outcome === IOutcome.WIN) {
                    totalWins++;
                }
                if (play.loggedDate) {
                    if (!lastPlayedDate || play.loggedDate.toDate() > lastPlayedDate.toDate()) {
                        lastPlayedDate = play.loggedDate;
                    }
                }
            }

            acc[gameId] = {
                id: gameId,
                game: first.gameName,
                gameImage: first.gameImage,
                totalWins,
                played: plays.length,
                lastPlayedDate,
            };

            return acc;
        }, {} as Record<string, {
            id: string;
            game: string;
            gameImage: string;
            totalWins: number;
            played: number;
            lastPlayedDate: ISession['loggedDate'];
        }>);

        return _orderBy(Object.values(groupedPlays), ['played'], ['desc']);
    }

    @Action(FetchSessionPlayDraft)
    async fetchSessionPlayDraft(ctx: StateContext<ListPlaysStateModel>, { uid }: FetchSessionPlayDraft) {
        const sessionPlayDraft = await this._sessionPlayService.fetchSessionPlayDraft(uid);

        return ctx.patchState({
            sessionPlayDraft,
        });
    }
}
