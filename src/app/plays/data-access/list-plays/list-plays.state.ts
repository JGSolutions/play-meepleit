import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { SessionPlaysService } from '../../../shared/services/session-plays.service';
import { ListPlaysStateModel } from './list-plays.types';
import { FetchPlays, FetchSessionPlayDraft } from './list-plays.actions';
import { listPlaysStateDefaults } from './list-plays.utils';
import { ISession, IOutcome } from '../../../shared/data-access/sessions/sessions.types';
import { orderBy as _orderBy } from 'lodash';
import { UserState } from '../../../shared/data-access/user/user.state';
import { IProfile, IUser } from '../../../shared/data-access/user/user.types';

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
        ListPlaysState.selectors.plays,
        UserState.userState,
        UserState.profile
    ])
    static groupedSessionPlays(
        plays: ISession[] | undefined,
        userState: IUser | null | undefined,
        profile: IProfile | undefined
    ) {
        if (!plays) {
            return [];
        }

        const groupedPlays = plays.reduce((acc, play) => {
            if (!acc[play.gameId]) {
                acc[play.gameId] = {
                    id: play.gameId,
                    game: play.gameName,
                    gameImage: play.gameImage,
                    totalWins: 0,
                    played: 0,
                    lastPlayedDate: play.loggedDate
                };
            }

            const group = acc[play.gameId];
            group.played++;

            const uid = profile?.uid ?? userState?.uid;
            if (play.players?.find(p => p.uid === uid)?.outcome === IOutcome.WIN) {
                group.totalWins++;
            }

            if (play.loggedDate) {
                if (!group.lastPlayedDate || play.loggedDate.toDate() > group.lastPlayedDate.toDate()) {
                    group.lastPlayedDate = play.loggedDate;
                }
            }

            return acc;
        }, {} as Record<string, {
            id: string;
            game: string;
            gameImage: string;
            totalWins: number;
            played: number;
            lastPlayedDate: typeof plays[0]['loggedDate']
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
    
    @Action(FetchPlays)
    async fetchPlays(ctx: StateContext<ListPlaysStateModel>, { authUserId }: FetchPlays) {
        const plays = await this._sessionPlayService.fetchSessionsPlays(authUserId);

        return ctx.patchState({
            plays,
        });
    }
}
