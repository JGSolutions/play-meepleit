import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { SessionPlaysService } from '../../../shared/services/session-plays.service';
import { ILogPlay, IOutcome } from '../../../shared/types/plays.types';
import { orderBy as _orderBy } from 'lodash';
import { gameProfileStateDefaults } from './game-profile.utils';
import { GameProfileStateModel } from './game-profile.types';
import { FetchAIFeedback, FetchPlaysForGame } from './game-profile.actions';
import { AIFeedbackService } from '../../../shared/services/ai-feedback.service';
import { calculateWinRate } from '../../../shared/utils/stats.utils';
import { Timestamp } from '@angular/fire/firestore';

@SelectorOptions({ injectContainerState: false })
@State<GameProfileStateModel>({
    name: gameProfileStateDefaults.sliceName,
    defaults: gameProfileStateDefaults.defaults
})
@Injectable()
export class GameProfileState {
    private _sessionPlayService = inject(SessionPlaysService);
    private _aiFeedbackService = inject(AIFeedbackService);

    public static selectors = createPropertySelectors<GameProfileStateModel>(GameProfileState);

    @Selector([GameProfileState.selectors.plays])
    static firstPlayed(plays: ILogPlay[] | undefined): Timestamp | undefined {
        if (!plays) {
            return undefined;
        }

        return _orderBy(plays, (play) => play.loggedDate, ['asc']).slice(0, 1)[0].loggedDate;
    }

    @Selector([GameProfileState.selectors.plays])
    static mostRecentPlays(plays: ILogPlay[] | undefined): ILogPlay[] | undefined {
        if (!plays) {
            return undefined;
        }

        return _orderBy(plays, ['loggedDate'], ['desc']).slice(0, 5);
    }

    @Selector([GameProfileState.selectors.plays])
    static highestScore(plays: ILogPlay[] | undefined): number | string {
        if (!plays || plays.length === 0) {
            return 0;
        }

        const scores = plays
            .map(play => play.score)
            .filter((score): score is number => score !== null && score !== undefined);

        if (scores.length === 0) {
            return 'N/A';
        }

        return Math.max(...scores);
    }

    @Selector([GameProfileState.selectors.plays])
    static lowestScore(plays: ILogPlay[] | undefined): number | string {
        if (!plays || plays.length === 0) {
            return 0;
        }

        const scores = plays
            .map(play => play.score)
            .filter((score): score is number => score !== null && score !== undefined);

        if (scores.length === 0) {
            return 'N/A';
        }

        return Math.min(...scores);
    }

    @Selector([GameProfileState.selectors.plays])
    static outComeCounts(plays: ILogPlay[] | undefined): { wins: number, losses: number } {
        if (!plays) {
            return { wins: 0, losses: 0 };
        }

        const wins = plays.filter(play => play.outcome === IOutcome.WIN).length;
        const losses = plays.filter(play => play.outcome === IOutcome.LOSE).length;

        return { wins, losses };
    }

    @Selector([GameProfileState.selectors.plays])
    static winPercentRate(plays: ILogPlay[] | undefined): number {
        if (!plays || plays.length === 0) {
            return 0;
        }

        return calculateWinRate(plays);
    }

    @Selector([GameProfileState.selectors.plays])
    static getGameDetails(plays: ILogPlay[] | undefined): ILogPlay | undefined {
        if (!plays || plays.length === 0) {
            return undefined;
        }

        return plays[0];
    }

    @Selector([GameProfileState.selectors.plays])
    static groupedSessionPlays(plays: ILogPlay[] | undefined) {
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

            if (play.outcome === IOutcome.WIN) {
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

    @Selector([GameProfileState.selectors.plays])
    static dataScores(plays: ILogPlay[] | undefined): { scores: number[]; dates: string[], sortedPlays: ILogPlay[] } | undefined {
        if (!plays) {
            return undefined;
        }

        const sortedPlays = [...plays].sort((a, b) => {
            const timeA = a.loggedDate?.toDate().getTime() ?? 0;
            const timeB = b.loggedDate?.toDate().getTime() ?? 0;
            return timeA - timeB;
        });

        // Extract dates and scores
        const dates = sortedPlays.map(play =>
            play.loggedDate?.toDate().toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric'
            }) ?? ''
        );

        const scores = sortedPlays.map(play => play.score ?? 0);

        return {
            scores,
            dates,
            sortedPlays
        };
    }

    @Selector([GameProfileState.selectors.plays])
    static dataFactions(plays: ILogPlay[] | undefined): { scores: number[]; dates: string[], factions: string[], sortedPlays: ILogPlay[] } {
        if (!plays) {
            return { scores: [], dates: [], factions: [], sortedPlays: [] };
        }

        const sortedPlays = [...plays].sort((a, b) => {
            const timeA = a.loggedDate?.toDate().getTime() ?? 0;
            const timeB = b.loggedDate?.toDate().getTime() ?? 0;
            return timeA - timeB;
        });

        const dates = sortedPlays.map(play =>
            play.loggedDate?.toDate().toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric'
            }) ?? ''
        );

        const scores = sortedPlays.map(play => play.score ?? 0);

        const factions = [...new Set(
            sortedPlays.flatMap(play =>
                play.faction ? [play.faction] : []
            )
        )];

        return {
            scores,
            dates,
            factions,
            sortedPlays
        };
    }

    @Action(FetchPlaysForGame)
    async fetchPlays(ctx: StateContext<GameProfileStateModel>, { authUserId, gameId }: FetchPlaysForGame) {
        const plays = await this._sessionPlayService.fetchSessionsPlaysForGame(authUserId, gameId);
        return ctx.patchState({
            plays,
        });
    }

    @Action(FetchAIFeedback)
    async fetchAIFeedback(ctx: StateContext<GameProfileStateModel>, { authUserId, gameId }: FetchAIFeedback) {
        const aiFeedback = await this._aiFeedbackService.getGameInsights(authUserId, gameId);
        return ctx.patchState({
            aiFeedback,
        });
    }
}
