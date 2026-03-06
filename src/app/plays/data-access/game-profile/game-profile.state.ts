import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { SessionPlaysService } from '../../../shared/services/session-plays.service';
import { ILogPlay, IOutcome } from '../../../shared/types/plays.types';
import { orderBy as _orderBy } from 'lodash';
import { gameProfileStateDefaults } from './game-profile.utils';
import { GameProfileStateModel } from './game-profile.types';
import { FetchAIFeedback, FetchPlaysForGame, ResetGameProfileState } from './game-profile.actions';
import { AIFeedbackService } from '../../../shared/services/ai-feedback.service';
import { calculateWinRate } from '../../../shared/utils/stats.utils';
import { Timestamp } from '@angular/fire/firestore';
import { IGameProfileItem } from '../../ui/game-profile-item/game-profile-item.types';
import { ExpansionState } from '../../../shared/data-access/expansion/expansion.state';
import { IExpansion } from '../../../shared/data-access/expansion/expansion.types';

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

        return _orderBy(plays, (play) => play.loggedDate, ['desc']);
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

    @Selector([
        GameProfileState.selectors.plays,
        ExpansionState.selectors.expansionsByGameId
    ])
    static gameProfileItems(
        plays: ILogPlay[] | undefined,
        expansionsByGameId: Record<string, IExpansion[]> | undefined
    ): IGameProfileItem[] {
        if (!plays) return [];
        const expansions = expansionsByGameId ?? {};

        return plays.map(play => {
            const loggedDate = play.loggedDate ?? Timestamp.now();
            return {
                id: play.id as string,
                gameId: play.gameId,
                gameName: play.gameName,
                score: play.score ?? null,
                outcome: play.outcome ?? IOutcome.LOSE,
                loggedDate,
                playerCount: play.playerCount,
                scoringType: play.scoringType,
                faction: play.faction ?? undefined,
                expansions: play.expansionIds?.map(id => expansions[id]?.[0]?.name).filter((name): name is string => !!name) ?? []
            };
        }).sort((a, b) => b.loggedDate.toDate().getTime() - a.loggedDate.toDate().getTime());
    }

    // Returns plays split into base game vs expansion plays
    @Selector([GameProfileState.selectors.plays])
    static expansionPlaysSplit(plays: ILogPlay[] | undefined): {
        baseGame: ILogPlay[];
        withExpansions: ILogPlay[];
    } {
        if (!plays) return { baseGame: [], withExpansions: [] };

        return {
            baseGame: plays.filter(play => !play.expansionIds?.length),
            withExpansions: plays.filter(play => play.expansionIds?.length > 0)
        };
    }

    /** Unique array of all expansion IDs referenced in plays. */
    @Selector([GameProfileState.selectors.plays])
    static allExpansionIds(plays: ILogPlay[] | undefined): string[] {
        if (!plays) return [];
        return [...new Set(plays.flatMap(p => p.expansionIds ?? []))];
    }

    // Returns win rate and avg score for base game vs expansions
    @Selector([GameProfileState.selectors.plays])
    static expansionVsBaseStats(plays: ILogPlay[] | undefined): {
        baseGame: { winRate: number; avgScore: number; plays: number };
        withExpansions: { winRate: number; avgScore: number; plays: number };
    } | undefined {
        if (!plays || plays.length === 0) return undefined;

        const hasAnyExpansions = plays.some(p => p.expansionIds?.length > 0);

        if (!hasAnyExpansions) return undefined;

        const calcStats = (subset: ILogPlay[]) => {
            if (subset.length === 0) return { winRate: 0, avgScore: 0, plays: 0 };

            const winRate = calculateWinRate(subset);

            const scores = subset
                .map(p => p.score)
                .filter((s): s is number => s !== null && s !== undefined);

            const avgScore = scores.length
                ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
                : 0;

            return { winRate, avgScore, plays: subset.length };
        };

        const base = plays.filter(p => !p.expansionIds?.length);
        const withExp = plays.filter(p => p.expansionIds?.length > 0);

        return {
            baseGame: calcStats(base),
            withExpansions: calcStats(withExp)
        };
    }

    // Per-expansion breakdown — how many times each expansion was included
    // @Selector([GameProfileState.selectors.plays])
    // static perExpansionStats(plays: ILogPlay[] | undefined): {
    //     expansionId: string;
    //     timesPlayed: number;
    //     winRate: number;
    //     avgScore: number;
    // }[] {
    //     if (!plays || plays.length === 0) return [];

    //     const expansionMap = new Map<string, ILogPlay[]>();

    //     plays.forEach(play => {
    //         play.expansionIds?.forEach(expId => {
    //             if (!expansionMap.has(expId)) {
    //                 expansionMap.set(expId, []);
    //             }
    //             expansionMap.get(expId)!.push(play);
    //         });
    //     });

    //     return Array.from(expansionMap.entries()).map(([expansionId, expPlays]) => {
    //         const scores = expPlays
    //             .map(p => p.score)
    //             .filter((s): s is number => s !== null && s !== undefined);

    //         const avgScore = scores.length
    //             ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    //             : 0;

    //         return {
    //             expansionId,
    //             timesPlayed: expPlays.length,
    //             winRate: calculateWinRate(expPlays),
    //             avgScore
    //         };
    //     });
    // }

    // Most played expansion combo (the exact set of expansions used together)
    @Selector([GameProfileState.selectors.plays])
    static mostPlayedExpansionCombo(plays: ILogPlay[] | undefined): {
        combo: string[];
        timesPlayed: number;
        winRate: number;
    } | undefined {
        if (!plays || plays.length === 0) return undefined;

        const comboMap = new Map<string, ILogPlay[]>();

        plays
            .filter(p => p.expansionIds?.length > 0)
            .forEach(play => {
                const key = [...play.expansionIds].sort().join('|');
                if (!comboMap.has(key)) comboMap.set(key, []);
                comboMap.get(key)!.push(play);
            });

        if (comboMap.size === 0) return undefined;

        const [topKey, topPlays] = [...comboMap.entries()]
            .sort((a, b) => b[1].length - a[1].length)[0];

        return {
            combo: topKey.split('|'),
            timesPlayed: topPlays.length,
            winRate: calculateWinRate(topPlays)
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

    @Action(ResetGameProfileState)
    resetGameProfileState(ctx: StateContext<GameProfileStateModel>) {
        return ctx.patchState(gameProfileStateDefaults.defaults);
    }
}
