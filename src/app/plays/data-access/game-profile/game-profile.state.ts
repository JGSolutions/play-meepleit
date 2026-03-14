import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { SessionPlaysService } from '../../../shared/services/session-plays.service';
import { ILogPlay, IOutcome } from '../../../shared/types/plays.types';
import { orderBy as _orderBy, keyBy as _keyBy } from 'lodash';
import { gameProfileStateDefaults } from './game-profile.utils';
import { GameProfileStateModel } from './game-profile.types';
import { FetchAIFeedback, FetchPlaysForGame, ResetGameProfileState } from './game-profile.actions';
import { AIFeedbackService } from '../../../shared/services/ai-feedback.service';
import { calculateWinRate } from '../../../shared/utils/stats.utils';
import { Timestamp } from '@angular/fire/firestore';
import { IGameProfileItem } from '../../ui/game-profile-item/game-profile-item.types';
import { VariantState } from '../../../shared/data-access/variants/variant.state';
import { EVariantSource, EVariantType, IVariant } from '../../../shared/data-access/variants/variant.types';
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
        if (!plays?.length) return undefined;
        let earliest: ILogPlay | undefined;
        let earliestTime = Infinity;
        for (const play of plays) {
            const t = play.loggedDate?.toDate().getTime();
            if (t != null && t < earliestTime) {
                earliestTime = t;
                earliest = play;
            }
        }
        return earliest?.loggedDate;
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
        if (!plays?.length) return 0;
        let max = -Infinity;
        let hasScore = false;
        for (const play of plays) {
            const s = play.score;
            if (s != null && typeof s === 'number') {
                hasScore = true;
                if (s > max) max = s;
            }
        }
        return hasScore ? max : 'N/A';
    }

    @Selector([GameProfileState.selectors.plays])
    static lowestScore(plays: ILogPlay[] | undefined): number | string {
        if (!plays?.length) return 0;
        let min = Infinity;
        let hasScore = false;
        for (const play of plays) {
            const s = play.score;
            if (s != null && typeof s === 'number') {
                hasScore = true;
                if (s < min) min = s;
            }
        }
        return hasScore ? min : 'N/A';
    }

    @Selector([GameProfileState.selectors.plays])
    static outComeCounts(plays: ILogPlay[] | undefined): { wins: number, losses: number } {
        if (!plays) return { wins: 0, losses: 0 };
        let wins = 0;
        let losses = 0;
        for (const play of plays) {
            if (play.outcome === IOutcome.WIN) wins++;
            else if (play.outcome === IOutcome.LOSE) losses++;
        }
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
        VariantState.getVariantsForGame
    ])
    static gameProfileItems(
        plays: ILogPlay[] | undefined,
        getVariantsForGame: (gameId: string, type?: EVariantType, source?: EVariantSource) => IVariant[] | undefined
    ): IGameProfileItem[] {
        if (!plays) return [];

        return plays.map(play => {
            const expansionsForGame = getVariantsForGame(
                play.gameId,
                EVariantType.MODULE,
                EVariantSource.EXPANSION
            );
            const expansions = _keyBy(expansionsForGame, 'docId');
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
                expansions: play.variantComponents?.map(id => expansions[id]?.name).filter((name): name is string => !!name) ?? []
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
        const baseGame: ILogPlay[] = [];
        const withExpansions: ILogPlay[] = [];

        for (const play of plays) {
            if (play.variantComponents?.length) withExpansions.push(play);
            else baseGame.push(play);
        }

        return { baseGame, withExpansions };
    }

    // Returns win rate and avg score for base game vs expansions
    @Selector([GameProfileState.selectors.plays])
    static expansionVsBaseStats(plays: ILogPlay[] | undefined): {
        baseGame: { winRate: number; avgScore: number; plays: number };
        withExpansions: { winRate: number; avgScore: number; plays: number };
    } | undefined {
        if (!plays?.length) return undefined;

        const base: ILogPlay[] = [];
        const withExp: ILogPlay[] = [];
        for (const p of plays) {
            if (p.variantComponents?.length) withExp.push(p);
            else base.push(p);
        }
        if (withExp.length === 0) return undefined;

        const calcStats = (subset: ILogPlay[]) => {
            if (subset.length === 0) return { winRate: 0, avgScore: 0, plays: 0 };
            let sum = 0;
            let scoreCount = 0;
            for (const p of subset) {
                const s = p.score;
                if (s != null && typeof s === 'number') {
                    sum += s;
                    scoreCount++;
                }
            }
            return {
                winRate: calculateWinRate(subset),
                avgScore: scoreCount ? Math.round(sum / scoreCount) : 0,
                plays: subset.length
            };
        };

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
    @Selector([
        GameProfileState.selectors.plays,
        VariantState.getVariantsForGame
    ])
    static mostPlayedExpansionCombo(
        plays: ILogPlay[] | undefined,
        getVariantsForGame: (gameId: string, type?: EVariantType, source?: EVariantSource) => IVariant[] | undefined
    ): {
        combo: string[];
        timesPlayed: number;
        winRate: number;
    } | undefined {
        if (!plays || plays.length === 0) return undefined;

        const comboMap = new Map<string, ILogPlay[]>();
        const expansionsForGame = getVariantsForGame(
            plays[0].gameId,
            EVariantType.MODULE,
            EVariantSource.EXPANSION
        );
        const expansions = _keyBy(expansionsForGame, 'docId');

        plays
            .filter(p => (p.variantComponents?.length ?? 0) > 0)
            .forEach(play => {
                const key = [...play.variantComponents].sort().join('|');
                if (!comboMap.has(key)) comboMap.set(key, []);
                comboMap.get(key)!.push(play);
            });

        if (comboMap.size === 0) return undefined;

        let topKey = '';
        let topPlays: ILogPlay[] = [];
        for (const [key, arr] of comboMap.entries()) {
            if (arr.length > topPlays.length) {
                topKey = key;
                topPlays = arr;
            }
        }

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
