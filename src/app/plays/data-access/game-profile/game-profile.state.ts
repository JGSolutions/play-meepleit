import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { SessionPlaysService } from '../../../shared/services/session-plays.service';
import { ILogPlay, IOutcome } from '../../../shared/types/plays.types';
import { orderBy as _orderBy, keyBy as _keyBy } from 'lodash';
import { gameProfileStateDefaults } from './game-profile.utils';
import { GameProfileStateModel } from './game-profile.types';
import { FetchAIFeedback, FetchPlaysForGame, ResetGameProfileState } from './game-profile.actions';
import { AIFeedbackService } from '../../../shared/services/ai-feedback.service';
import { calculateWinRateForUser } from '../../../shared/utils/stats.utils';
import { Timestamp } from '@angular/fire/firestore';
import { IGameProfileItem } from '../../ui/game-profile-item/game-profile-item.types';
import { VariantState } from '../../../shared/data-access/variants/variant.state';
import { EVariantSource, EVariantType, IVariant } from '../../../shared/data-access/variants/variant.types';
import { UserState } from '../../../shared/data-access/user/user.state';
import { IProfile, IUser } from '../../../shared/data-access/user/user.types';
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

    @Selector([
        GameProfileState.selectors.plays,
        UserState.userState,
        UserState.profile
    ])
    static highestScore(
        plays: ILogPlay[] | undefined,
        userState: IUser | null | undefined,
        profile: IProfile | undefined,
    ): number | string {
        if (!plays?.length) return 0;

        const uid = profile?.uid ?? userState?.uid;

        const max = plays.reduce<number | null>((acc, play) => {
            const playersByUid = uid
                ? new Map(play.players?.map(p => [p.uid, p]))
                : null;

            const s = playersByUid?.get(uid!)?.score ?? null;

            if (s == null || typeof s !== 'number') return acc;
            return acc === null ? s : Math.max(acc, s);
        }, null);

        return max !== null ? max : 'N/A';
    }

    @Selector([
        GameProfileState.selectors.plays,
        UserState.userState,
        UserState.profile
    ])
    static lowestScore(
        plays: ILogPlay[] | undefined,
        userState: IUser | null | undefined,
        profile: IProfile | undefined,
    ): number | string {
        if (!plays?.length) return 0;
        const uid = profile?.uid ?? userState?.uid;
        let min = Infinity;
        let hasScore = false;
        for (const play of plays) {
            const player = uid ? play.players?.find(p => p.uid === uid) : null;
            const s = player?.score;
            if (s != null && typeof s === 'number') {
                hasScore = true;
                if (s < min) min = s;
            }
        }
        return hasScore ? min : 'N/A';
    }

    @Selector([
        GameProfileState.selectors.plays,
        UserState.userState,
        UserState.profile
    ])
    static outComeCounts(
        plays: ILogPlay[] | undefined,
        userState: IUser | null | undefined,
        profile: IProfile | undefined,
    ): { wins: number, losses: number } {
        if (!plays) return { wins: 0, losses: 0 };
        const uid = profile?.uid ?? userState?.uid;
        let wins = 0;
        let losses = 0;
        for (const play of plays) {
            const player = uid ? play.players?.find(p => p.uid === uid) : null;
            const outcome = player?.outcome;
            if (outcome === IOutcome.WIN) wins++;
            else if (outcome === IOutcome.LOSE) losses++;
        }
        return { wins, losses };
    }

    @Selector([GameProfileState.selectors.plays,
        UserState.userState,
        UserState.profile
    ])
    static winPercentRate(
        plays: ILogPlay[] | undefined,
        userState: IUser | null | undefined,
        profile: IProfile | undefined,
    ): number {
        if (!plays || plays.length === 0) {
            return 0;
        }

        const uid = profile?.uid ?? userState?.uid;

        return calculateWinRateForUser(plays, uid as string);
    }

    @Selector([GameProfileState.selectors.plays])
    static getGameDetails(plays: ILogPlay[] | undefined): ILogPlay | undefined {
        if (!plays || plays.length === 0) {
            return undefined;
        }

        return plays[0];
    }

    @Selector([
        GameProfileState.selectors.plays,
        UserState.userState,
        UserState.profile
    ])
    static dataScores(
        plays: ILogPlay[] | undefined,
        userState: IUser | null | undefined,
        profile: IProfile | undefined,
    ): {
        scores: number[];
        dates: string[],
        sortedPlays: { outcome: IOutcome; score: number; loggedDate: Timestamp | undefined; }[] } | undefined {
        if (!plays) {
            return undefined;
        }

        const uid = profile?.uid ?? userState?.uid;

        const flattenedPlays = plays.map(play => {
            const player = play.players?.find(p => p.uid === uid);
            return {
                outcome: player?.outcome ?? IOutcome.LOSE,
                score: player?.score ?? 0,
                loggedDate: play.loggedDate
            };
        });

        const sortedPlays = flattenedPlays.sort((a, b) => {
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

        const scores = sortedPlays.map(play => play.score);

        return {
            scores,
            dates,
            sortedPlays
        };
    }

    @Selector([
        GameProfileState.selectors.plays,
        VariantState.getVariantsForGame,
        UserState.userState,
        UserState.profile
    ])
    static dataFactions(
        plays: ILogPlay[] | undefined,
        getVariantsForGame: (gameId: string, type?: EVariantType, source?: EVariantSource) => IVariant[] | undefined,
        userState: IUser | null | undefined,
        profile: IProfile | undefined,
    ): {
        scores: number[];
        dates: string[],
        factions: string[],
        sortedPlays: { outcome: IOutcome; score: number; loggedDate: Timestamp | undefined; faction: string | undefined; gameId: string; }[]
    } {
        if (!plays || plays.length === 0) {
            return { scores: [], dates: [], factions: [], sortedPlays: [] };
        }

        const uid = profile?.uid ?? userState?.uid;

        const factionsForGame = getVariantsForGame(
            plays[0].gameId,
            EVariantType.FACTION,
            EVariantSource.BASE
        );
        const factionMap = _keyBy(factionsForGame, 'docId');

        const flattenedPlays = plays.map(play => {
            const player = play.players?.find(p => p.uid === uid);
            const factionId = player?.variantComponent;
            const factionName = factionId ? factionMap[factionId]?.name : undefined;

            return {
                outcome: player?.outcome ?? IOutcome.LOSE,
                score: player?.score ?? 0,
                loggedDate: play.loggedDate,
                gameId: play.gameId,
                faction: factionName
            };
        });

        const sortedPlays = [...flattenedPlays].sort((a, b) => {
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

        const scores = sortedPlays.map(play => play.score);

        const factions = [...new Set(
            sortedPlays.map(play => play.faction).filter((f): f is string => !!f)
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
        VariantState.getVariantsForGame,
        UserState.userState,
        UserState.profile,
    ])
    static gameProfileItems(
        plays: ILogPlay[] | undefined,
        getVariantsForGame: (gameId: string, type?: EVariantType, source?: EVariantSource) => IVariant[] | undefined,
        userState: IUser | null | undefined,
        profile: IProfile | undefined,
    ): IGameProfileItem[] {
        if (!plays) return [];

        const uid = profile?.uid ?? userState?.uid;
        const expansionsForGame = getVariantsForGame(
            plays[0].gameId,
            EVariantType.MODULE,
            EVariantSource.EXPANSION
        );
        const expansions = _keyBy(expansionsForGame, (e) => e.docId || '');

        const factionsForGame = getVariantsForGame(
            plays[0].gameId,
            EVariantType.FACTION,
            EVariantSource.BASE
        );
        const factions = _keyBy(factionsForGame, (f) => f.docId || '');

        return plays.map(play => {
            const loggedDate = play.loggedDate ?? Timestamp.now();
            const player = play.players?.find(p => p.uid === uid);

            return {
                id: play.id as string,
                gameId: play.gameId,
                gameName: play.gameName,
                score: player?.score ?? null,
                outcome: player?.outcome ?? IOutcome.LOSE,
                loggedDate,
                scoringType: play.scoringType,
                faction: player?.variantComponent ? factions[player.variantComponent]?.name : undefined,
                expansions: play.variantComponents?.map(id => expansions[id]?.name).filter((name): name is string => !!name) ?? []
            };
        }).sort((a, b) => (b.loggedDate?.toDate().getTime() ?? 0) - (a.loggedDate?.toDate().getTime() ?? 0));
    }

    // Returns plays split into base game vs expansion plays
    @Selector([
        GameProfileState.selectors.plays,
        VariantState.getVariantsForGame
    ])
    static expansionPlaysSplit(
        plays: ILogPlay[] | undefined,
        getVariantsForGame: (gameId: string, type?: EVariantType, source?: EVariantSource) => IVariant[] | undefined
    ): {
        baseGame: ILogPlay[];
        withExpansions: ILogPlay[];
    } {
        if (!plays?.length) return { baseGame: [], withExpansions: [] };

        const expansionsForGame = getVariantsForGame(
            plays[0].gameId,
            EVariantType.MODULE,
            EVariantSource.EXPANSION
        );
        const expansions = _keyBy(expansionsForGame || [], (v: IVariant) => v.docId);

        const baseGame: ILogPlay[] = [];
        const withExpansions: ILogPlay[] = [];

        for (const play of plays) {
            if (play.variantComponents?.length && play.variantComponents.some((id: string) => !!expansions[id])) {
                withExpansions.push(play);
            } else {
                baseGame.push(play);
            }
        }

        return { baseGame, withExpansions };
    }

    // Returns win rate and avg score for base game vs expansions
    @Selector([
        GameProfileState.selectors.plays,
        VariantState.getVariantsForGame,
        UserState.userState,
        UserState.profile
    ])
    static expansionVsBaseStats(
        plays: ILogPlay[] | undefined,
        getVariantsForGame: (gameId: string, type?: EVariantType, source?: EVariantSource) => IVariant[] | undefined,
        userState: IUser | null | undefined,
        profile: IProfile | undefined,
    ): {
        baseGame: { winRate: number; avgScore: number; plays: number };
        withExpansions: { winRate: number; avgScore: number; plays: number };
    } | undefined {
        if (!plays?.length) return undefined;

        const uid = profile?.uid ?? userState?.uid;

        const expansionsForGame = getVariantsForGame(
            plays[0].gameId,
            EVariantType.MODULE,
            EVariantSource.EXPANSION
        );
        const expansions = _keyBy(expansionsForGame || [], (v: IVariant) => v.docId);

        const base: ILogPlay[] = [];
        const withExp: ILogPlay[] = [];

        for (const p of plays) {
            if (p.variantComponents?.length && p.variantComponents.some((id: string) => !!expansions[id])) {
                withExp.push(p);
            } else {
                base.push(p);
            }
        }

        if (withExp.length === 0) return undefined;

        const calcStats = (subset: ILogPlay[]) => {
            if (subset.length === 0) return { winRate: 0, avgScore: 0, plays: 0 };
            let sum = 0;
            let scoreCount = 0;
            for (const p of subset) {
                const player = uid ? p.players?.find(pl => pl.uid === uid) : null;
                const score = player?.score ?? null;
                if (score != null && typeof score === 'number') {
                    sum += score;
                    scoreCount++;
                }
            }
            return {
                winRate: calculateWinRateForUser(subset, uid as string),
                avgScore: scoreCount ? Math.round(sum / scoreCount) : 0,
                plays: subset.length
            };
        };

        return {
            baseGame: calcStats(base),
            withExpansions: calcStats(withExp)
        };
    }

    @Selector([
        GameProfileState.selectors.plays,
        VariantState.getVariantsForGame,
        UserState.userState,
        UserState.profile
    ])
    static averageScorePerExpansion(
        plays: ILogPlay[] | undefined,
        getVariantsForGame: (gameId: string, type?: EVariantType, source?: EVariantSource) => IVariant[] | undefined,
        userState: IUser | null | undefined,
        profile: IProfile | undefined,
    ): { name: string; averageScore: number; playCount: number }[] {
        if (!plays?.length) return [];

        const uid = profile?.uid ?? userState?.uid;

        const expansionsForGame = getVariantsForGame(
            plays[0].gameId,
            EVariantType.MODULE,
            EVariantSource.EXPANSION
        );
        const expansions = _keyBy(expansionsForGame || [], (v: IVariant) => v.docId);

        const expansionStats: Record<string, { sum: number; count: number }> = {};

        for (const play of plays) {
            const player = uid ? play.players?.find(p => p.uid === uid) : null;
            const score = player?.score;

            if (score != null && typeof score === 'number' && play.variantComponents?.length) {
                for (const variantId of play.variantComponents) {
                    if (expansions[variantId]) {
                        if (!expansionStats[variantId]) {
                            expansionStats[variantId] = { sum: 0, count: 0 };
                        }
                        expansionStats[variantId].sum += score;
                        expansionStats[variantId].count++;
                    }
                }
            }
        }

        const res = Object.keys(expansionStats).map(variantId => {
            const variant = expansions[variantId] as IVariant;
            return {
                name: variant.name,
                averageScore: Math.round(expansionStats[variantId].sum / expansionStats[variantId].count),
                playCount: expansionStats[variantId].count
            };
        }).sort((a, b) => b.averageScore - a.averageScore);

        return res;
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
