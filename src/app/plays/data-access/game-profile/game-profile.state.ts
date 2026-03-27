import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext, Store } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { orderBy as _orderBy, keyBy as _keyBy } from 'lodash';
import { gameProfileStateDefaults } from './game-profile.utils';
import { GameProfileStateModel } from './game-profile.types';
import { FetchAIFeedback, PatchGameId, ResetGameProfileState } from './game-profile.actions';
import { AIFeedbackService } from '../../../shared/services/ai-feedback.service';
import { calculateWinRateForUser } from '../../../shared/utils/stats.utils';
import { Timestamp } from '@angular/fire/firestore';
import { IGameProfileItem } from '../../ui/game-profile-item/game-profile-item.types';
import { VariantState } from '../../../shared/data-access/variants/variant.state';
import { EVariantSource, EVariantType, IVariant } from '../../../shared/data-access/variants/variant.types';
import { UserState } from '../../../shared/data-access/user/user.state';
import { IProfile, IUser } from '../../../shared/data-access/user/user.types';
import { ISession, IOutcome } from '../../../shared/data-access/sessions/sessions.types';
import { SessionsState } from '../../../shared/data-access/sessions/sessions.state';

/** Plays may store either Firestore doc id or expansion name in variantComponents (see variantExpansionList). */
function findExpansionVariant(componentId: string, expansions: IVariant[]): IVariant | undefined {
    return (
        expansions.find((v) => v.docId === componentId) ??
        expansions.find((v) => v.name === componentId)
    );
}

function expansionStatsBucketKey(variant: IVariant): string {
    return variant.docId ?? variant.name;
}

@SelectorOptions({ injectContainerState: false })
@State<GameProfileStateModel>({
    name: gameProfileStateDefaults.sliceName,
    defaults: gameProfileStateDefaults.defaults
})
@Injectable()
export class GameProfileState {
    private readonly _store = inject(Store);
    private _aiFeedbackService = inject(AIFeedbackService);

    public static selectors = createPropertySelectors<GameProfileStateModel>(GameProfileState);

    @Selector([
        SessionsState.selectors.sessionsByGameId,
        GameProfileState.selectors.gameId
    ])
    static sessionsForGame(plays: Record<string, ISession[]>, gameId: string | undefined): ISession[] | undefined {
        return gameId ? plays[gameId] : undefined;
    }

    @Selector([GameProfileState.sessionsForGame])
    static firstPlayed(plays: ISession[] | undefined): Timestamp | undefined {
        if (!plays?.length) return undefined;
        let earliest: ISession | undefined;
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

    @Selector([GameProfileState.sessionsForGame])
    static mostRecentPlays(plays: ISession[] | undefined): ISession[] | undefined {
        if (!plays) {
            return undefined;
        }

        return _orderBy(plays, (play) => play.loggedDate, ['desc']);
    }

    @Selector([
        GameProfileState.sessionsForGame,
        UserState.userState,
        UserState.profile
    ])
    static highestScore(
        plays: ISession[] | undefined,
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
        GameProfileState.sessionsForGame,
        UserState.userState,
        UserState.profile
    ])
    static lowestScore(
        plays: ISession[] | undefined,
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
        GameProfileState.sessionsForGame,
        UserState.userState,
        UserState.profile
    ])
    static outComeCounts(
        plays: ISession[] | undefined,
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

    @Selector([GameProfileState.sessionsForGame,
        UserState.userState,
        UserState.profile
    ])
    static winPercentRate(
        plays: ISession[] | undefined,
        userState: IUser | null | undefined,
        profile: IProfile | undefined,
    ): number {
        if (!plays || plays.length === 0) {
            return 0;
        }

        const uid = profile?.uid ?? userState?.uid;

        return calculateWinRateForUser(plays, uid as string);
    }

    @Selector([GameProfileState.sessionsForGame])
    static getGameDetails(plays: ISession[] | undefined): ISession | undefined {
        if (!plays || plays.length === 0) {
            return undefined;
        }

        return plays[0];
    }

    @Selector([
        GameProfileState.sessionsForGame,
        UserState.userState,
        UserState.profile
    ])
    static dataScores(
        plays: ISession[] | undefined,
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
        GameProfileState.sessionsForGame,
        VariantState.getVariantsForGame,
        UserState.userState,
        UserState.profile
    ])
    static dataFactions(
        plays: ISession[] | undefined,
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
        SessionsState.getSessionsForGame,
        VariantState.getVariantsForGame,
        UserState.userState,
        UserState.profile,
    ])
    static gameProfileItems(
        sessionPlays: (gameId: string) => ISession[] | undefined,
        getVariantsForGame: (gameId: string, type?: EVariantType, source?: EVariantSource) => IVariant[] | undefined,
        userState: IUser | null | undefined,
        profile: IProfile | undefined,
    ): (gameId: string) => IGameProfileItem[] {
        return (gameId: string) => {
            const plays = sessionPlays(gameId);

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
    }

    // Returns plays split into base game vs expansion plays
    @Selector([
        GameProfileState.sessionsForGame,
        VariantState.getVariantsForGame
    ])
    static expansionPlaysSplit(
        plays: ISession[] | undefined,
        getVariantsForGame: (gameId: string, type?: EVariantType, source?: EVariantSource) => IVariant[] | undefined
    ): {
        baseGame: ISession[];
        withExpansions: ISession[];
    } {
        if (!plays?.length) return { baseGame: [], withExpansions: [] };

        const expansionsForGame = getVariantsForGame(
            plays[0].gameId,
            EVariantType.MODULE,
            EVariantSource.EXPANSION
        );
        const expansions = _keyBy(expansionsForGame || [], (v: IVariant) => v.docId);

        const baseGame: ISession[] = [];
        const withExpansions: ISession[] = [];

        for (const play of plays) {
            if (play.variantComponents?.length && play.variantComponents.some((id: string) => !!expansions[id])) {
                withExpansions.push(play);
            } else {
                baseGame.push(play);
            }
        }

        return { baseGame, withExpansions };
    }

    @Selector([
        GameProfileState.sessionsForGame,
        VariantState.getVariantsForGame,
        UserState.userState,
        UserState.profile
    ])
    static averageScorePerExpansion(
        plays: ISession[] | undefined,
        getVariantsForGame: (gameId: string, type?: EVariantType, source?: EVariantSource) => IVariant[] | undefined,
        userState: IUser | null | undefined,
        profile: IProfile | undefined,
    ): { name: string; averageScore: number; playCount: number }[] {
        if (!plays?.length) return [];

        const uid = profile?.uid ?? userState?.uid;
        const expansionVariants =
            getVariantsForGame(
                plays[0].gameId,
                EVariantType.MODULE,
                EVariantSource.EXPANSION
            ) ?? [];

        const byKey: Record<string, { sum: number; count: number }> = {};
        let baseSum = 0;
        let baseCount = 0;

        for (const play of plays) {
            const player = uid ? play.players?.find((p) => p.uid === uid) : null;
            const score = player?.score;
            if (score == null || typeof score !== 'number') continue;

            const onPlay = [
                ...new Map(
                    (play.variantComponents ?? [])
                        .map((id) => findExpansionVariant(id, expansionVariants))
                        .filter((v): v is IVariant => v != null)
                        .map((v) => [expansionStatsBucketKey(v), v] as const)
                ).values(),
            ];

            if (onPlay.length === 0) {
                baseSum += score;
                baseCount++;
            } else {
                for (const variant of onPlay) {
                    const key = expansionStatsBucketKey(variant);
                    if (!byKey[key]) byKey[key] = { sum: 0, count: 0 };
                    byKey[key].sum += score;
                    byKey[key].count++;
                }
            }
        }

        if (Object.keys(byKey).length === 0) return [];

        const rows = Object.keys(byKey).map((key) => {
            const variant = expansionVariants.find((v) => expansionStatsBucketKey(v) === key);
            const { sum, count } = byKey[key];
            return {
                name: variant?.name ?? key,
                averageScore: Math.round(sum / count),
                playCount: count,
            };
        });

        if (baseCount > 0) {
            rows.push({
                name: 'Base Game',
                averageScore: Math.round(baseSum / baseCount),
                playCount: baseCount,
            });
        }

        return rows.sort((a, b) => b.averageScore - a.averageScore);
    }


    @Action(FetchAIFeedback)
    async fetchAIFeedback(ctx: StateContext<GameProfileStateModel>, { authUserId, gameId }: FetchAIFeedback) {
        const aiFeedback = await this._aiFeedbackService.getGameInsights(authUserId, gameId);
        return ctx.patchState({
            aiFeedback,
        });
    }

    @Action(PatchGameId)
    patchGameId(ctx: StateContext<GameProfileStateModel>, { gameId }: PatchGameId,) {
        return ctx.patchState({
            gameId
        });
    }

    @Action(ResetGameProfileState)
    resetGameProfileState(ctx: StateContext<GameProfileStateModel>) {
        return ctx.patchState(gameProfileStateDefaults.defaults);
    }
}
