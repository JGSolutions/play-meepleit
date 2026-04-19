/* eslint-disable @typescript-eslint/no-explicit-any */
import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { SessionPlayStateModel } from './session-play.types';
import {
    SearchGame,
    StartDraftSessionPlay,
    ResetLogPlayState,
    FetchedRecentPlayedGames,
    ResetSearchResults,
    SetSessionPlayByProperty,
    FetchPlay,
    FetchSessionPlayDraft,
    RemoveSessionPlay,
    SetVariantComponents,
    RemoveVariantComponent,
    UpdateSelectedPlayer,
    AddPlayersToSessionPlay,
    RemovePlayerFromSessionPlay,
    UpdateSoloPlayer,
    FetchHighestScoreForGameByUser,
    DuplicateSessionPlay,
    FetchHasDraftSessionPlay,
} from './session-play.actions';
import { BoardGameService } from '../../../shared/services/board-game.service';
import { IScoringType } from '../../../shared/types/board-game.types';
import { append, patch, updateItem } from '@ngxs/store/operators';
import { SessionPlaysService } from '../../../shared/services/session-plays.service';
import { ILogPlay, IOutcome, IPlayer } from '../../../shared/types/plays.types';
import { playersWithOutcomesFromScores, sessionPlayStateDefaults } from './session-play.utils';
import { VariantState } from '../../../shared/data-access/variants/variant.state';
import { EVariantSource, EVariantType, IVariant } from '../../../shared/data-access/variants/variant.types';
import { Timestamp } from '@angular/fire/firestore';
import { IVariantList } from '../../../shared/ui/options-list/variant-list/variant-list.types';

@SelectorOptions({ injectContainerState: false })
@State<SessionPlayStateModel>({
    name: sessionPlayStateDefaults.sliceName,
    defaults: sessionPlayStateDefaults.defaults
})
@Injectable()
export class SessionPlayState {
    private _boardGameService = inject(BoardGameService);
    private _sessionPlayService = inject(SessionPlaysService);

    public static selectors = createPropertySelectors<SessionPlayStateModel>(SessionPlayState);

    @Selector([SessionPlayState.selectors.selectedLogPlay])
    static players(selectedLogPlay: Partial<ILogPlay> | undefined): IPlayer[] {
        if (!selectedLogPlay) {
            return [];
        }

        return selectedLogPlay.players ?? [];
    }

    @Selector([SessionPlayState.selectors.selectedLogPlay])
    static selectedGame(selectedLogPlay: Partial<ILogPlay> | undefined): string[] {
        if (!selectedLogPlay?.gameName) {
            return [];
        }

        return [selectedLogPlay.gameName];
    }

    @Selector([SessionPlayState.selectors.selectedLogPlay])
    static hasDraftSessionPlay(selectedLogPlay: Partial<ILogPlay> | undefined): boolean {
        return selectedLogPlay?.isDraft || false;
    }

    @Selector([
        SessionPlayState.selectors.selectedLogPlay,
        VariantState.getVariantsForGame,
    ])
    static resolvedVariantComponents(
        selectedLogPlay: Partial<ILogPlay> | undefined,
        getVariantsForGame: (gameId: string) => IVariant[] | undefined,
    ): IVariant[] {
        const gameId = selectedLogPlay?.gameId;
        const ids = selectedLogPlay?.variantComponents ?? [];
        if (!gameId || !ids.length) return [];
        const variants = getVariantsForGame(gameId);

        if (!variants?.length) return [];

        return ids
            .map((id) => variants.find((v) => v.docId === id))
            .filter((v): v is IVariant => v != null);
    }

    @Selector([
        SessionPlayState.selectors.selectedLogPlay,
        VariantState.getVariantsForGame,
    ])
    static variantExpansionList(
        selectedLogPlay: Partial<ILogPlay> | undefined,
        getVariantsForGame: (gameId: string) => IVariant[] | undefined,
    ): IVariantList[] {
        const gameId = selectedLogPlay?.gameId;

        if (!gameId) return [];

        const variants = getVariantsForGame(gameId);

        const expansions = variants?.filter((variant) => {
            return variant.type === EVariantType.MODULE && variant.source === EVariantSource.EXPANSION;
        });

        return expansions?.map((v) => ({ id: v.docId ?? v.name, name: v.name })) ?? [];
    }

    @Action(SearchGame)
    async searchGame(ctx: StateContext<SessionPlayStateModel>, { query, type = 'boardgame' }: SearchGame) {
        const searchedGameResults = await this._boardGameService.fullTextSearch(query as string, type);

        return ctx.patchState({
            searchedGameResults,
        });
    }

    @Action(FetchSessionPlayDraft)
    async fetchSessionPlayDraft(ctx: StateContext<SessionPlayStateModel>, { uid }: FetchSessionPlayDraft) {
        const sessionPlayDraft = await this._sessionPlayService.fetchSessionPlayDraft(uid);

        return ctx.patchState({
            selectedLogPlay: sessionPlayDraft,
        });
    }

    @Action(FetchHasDraftSessionPlay)
    async fetchHasDraftSessionPlay(ctx: StateContext<SessionPlayStateModel>, { uid }: FetchHasDraftSessionPlay) {
        const hasDraftSessionPlay = await this._sessionPlayService.fetchSessionPlayDraft(uid);

        return ctx.patchState({
            hasDraftSessionPlay: hasDraftSessionPlay?.isDraft || false
        });
    }

    @Action(FetchHighestScoreForGameByUser)
    async fetchHighestScoreForGameByUser(ctx: StateContext<SessionPlayStateModel>, { gameId, uid }: FetchHighestScoreForGameByUser) {
        const plays = await this._sessionPlayService.getHighestScoreForGameByUser(gameId, uid);
        const personalBestScore = plays.length > 0 ? plays[0].userScore ?? null : null;

        return ctx.patchState({
            personalBestScore,
        });
    }

    @Action(StartDraftSessionPlay)
    async startDraftSessionPlay(
        { setState, getState }: StateContext<SessionPlayStateModel>,
        { gameId, authUser }: StartDraftSessionPlay,
    ) {
        const playState = getState().selectedLogPlay;

        const gameDetails = await this._boardGameService.getBoardGameDetails(gameId);

        const currentAuthPlayer = {
            uid: authUser.uid,
            name: authUser.displayName,
            score: 0,
            outcome: IOutcome.WIN,
            variantComponent: '',
        }

        const selectedLogPlay: Partial<ILogPlay> = {
            gameId,
            gameName: gameDetails[0].gameName,
            gameImage: gameDetails[0].gameImage,
            categories: gameDetails[0].categories,
            mechanics: gameDetails[0].mechanics,
            yearPublished: gameDetails[0].yearPublished,
            variantComponents: [],
            players: [currentAuthPlayer],
            designer: gameDetails[0].designer ?? '',
            publisher: gameDetails[0].publisher ?? '',
            loggedDate: Timestamp.now(),
            scoringType: IScoringType.POINTS,
            uid: authUser.uid,
            userScore: 0,
            userOutcome: IOutcome.WIN,
            playerCount: 1,
            isDraft: true,
        };

        if (playState?.id) {
            await this._sessionPlayService.updateSessionPlay(playState.id as string, selectedLogPlay);
            selectedLogPlay.id = playState.id;
        } else {
            const docRef = await this._sessionPlayService.addSessionPlay(selectedLogPlay);
            selectedLogPlay.id = docRef.id;
        }

        return setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch(selectedLogPlay),
            }),
        );
    }

    @Action(FetchedRecentPlayedGames)
    async fetchedRecentPlayedGames({ setState }: StateContext<SessionPlayStateModel>, { uid, limit }: FetchedRecentPlayedGames) {
        const data = await this._sessionPlayService.fetchRecentPlays(uid, limit);

        const groupedByGame = data.reduce((acc: any[], d: ILogPlay) => {
            const existing = acc.find(item => item.game === d.gameName);

            if (existing) {
                existing.count++;
            } else {
                acc.push({
                    game: d.gameName,
                    image: d.gameImage,
                    loggedDate: d.loggedDate,
                    id: d.gameId,
                    count: 1
                });
            }

            return acc;
        }, []);

        return setState(
            patch<SessionPlayStateModel>({
                recentPlays: groupedByGame,
            }),
        );
    }

    @Action(ResetLogPlayState)
    resetLogPlayState(ctx: StateContext<SessionPlayStateModel>) {
        return ctx.patchState(sessionPlayStateDefaults.defaults);
    }

    @Action(ResetSearchResults)
    resetSearchResults(ctx: StateContext<SessionPlayStateModel>) {
        return ctx.patchState({
            searchedGameResults: undefined
        });
    }

    @Action(RemoveSessionPlay)
    async removeSessionPlay(ctx: StateContext<SessionPlayStateModel>, { id }: RemoveSessionPlay) {
        await this._sessionPlayService.removeSessionPlay(id);

        return ctx.patchState(sessionPlayStateDefaults.defaults);
    }

    @Action(FetchPlay)
    async fetchPlay(ctx: StateContext<SessionPlayStateModel>, { id }: FetchPlay) {
        const play = await this._sessionPlayService.getSessionPlayForId(id);

        return ctx.patchState({
            selectedLogPlay: play,
        });
    }

    @Action(DuplicateSessionPlay)
    async duplicateSessionPlay(ctx: StateContext<SessionPlayStateModel>, { id }: DuplicateSessionPlay) {
        const play = await this._sessionPlayService.getSessionPlayForId(id);

        if (!play) {
            return;
        }

        const duplicatePlay: Partial<ILogPlay> = {
            ...play,
            loggedDate: Timestamp.now(),
            isDraft: true,
        };

        delete duplicatePlay.id;

        const docRef = await this._sessionPlayService.addSessionPlay(duplicatePlay);
        duplicatePlay.id = docRef.id;

        return ctx.patchState({
            selectedLogPlay: duplicatePlay,
        });
    }

    /**
     * deprecated
     *
     * @returns
     */
    @Action(SetSessionPlayByProperty)
    async setSessionPlayByProperty(ctx: StateContext<SessionPlayStateModel>, { id, value, property }: SetSessionPlayByProperty) {
        await this._sessionPlayService.updateSessionPlay(id, {
            [property]: value
        });

        return ctx.setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    [property]: value,
                }),
            }),
        );
    }

    @Action(SetVariantComponents)
    async setVariantComponents(ctx: StateContext<SessionPlayStateModel>, { id, value }: SetVariantComponents) {
        const itemsToAppend = Array.isArray(value) ? value : [value];
        const current = ctx.getState().selectedLogPlay?.variantComponents ?? [];
        const itemsToAdd = itemsToAppend.filter(item => !current.includes(item));

        if (itemsToAdd.length === 0) {
            return;
        }

        const newVariantComponents = [...current, ...itemsToAdd];

        await this._sessionPlayService.updateSessionPlay(id, {
            variantComponents: newVariantComponents
        });

        return ctx.setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    variantComponents: append<string>(itemsToAdd),
                }),
            }),
        );
    }

    @Action(RemoveVariantComponent)
    async removeVariantComponent(ctx: StateContext<SessionPlayStateModel>, { sessionPlayId, value }: RemoveVariantComponent) {
        const current = ctx.getState().selectedLogPlay?.variantComponents ?? [];
        const newVariantComponents = current.filter((item) => item !== value);

        await this._sessionPlayService.updateSessionPlay(sessionPlayId, {
            variantComponents: newVariantComponents
        });

        return ctx.setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    variantComponents: newVariantComponents,
                }),
            }),
        );
    }

    @Action(UpdateSelectedPlayer)
    async updateSelectedPlayer(ctx: StateContext<SessionPlayStateModel>, { uid, value, property }: UpdateSelectedPlayer) {
        const state = ctx.getState();
        const logPlay = state.selectedLogPlay;
        const sessionPlayId = logPlay?.id;
        const scoringType = logPlay?.scoringType;
        const rootUid = logPlay?.uid;

        let nextPlayers = (logPlay?.players ?? []).map((player) => {
            if (player.uid === uid) {
                return { ...player, [property]: value };
            }
            if (property === 'outcome' && value === IOutcome.WIN) {
                return { ...player, outcome: IOutcome.LOSE };
            }
            return player;
        });

        if (property === 'score' && scoringType === IScoringType.POINTS) {
            nextPlayers = playersWithOutcomesFromScores(nextPlayers);
        }

        const owner = nextPlayers.find(p => p.uid === rootUid);

        ctx.setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    players: nextPlayers,
                    userScore: owner?.score,
                    userOutcome: owner?.outcome,
                    playerCount: nextPlayers.length
                }),
            })
        );

        if (sessionPlayId) {
            await this._sessionPlayService.updateSessionPlay(sessionPlayId, {
                players: nextPlayers,
                userScore: owner?.score,
                userOutcome: owner?.outcome,
                playerCount: nextPlayers.length
            });
        }
    }

    @Action(UpdateSoloPlayer)
    async updateSoloPlayer(ctx: StateContext<SessionPlayStateModel>, { uid, value }: UpdateSoloPlayer) {
        const sessionPlayId = ctx.getState().selectedLogPlay?.id;

        ctx.setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    players: updateItem<IPlayer>(
                        (player) => player?.uid === uid,
                        patch({ score: value.score, outcome: value.outcome })
                    ),
                    userScore: value.score,
                    userOutcome: value.outcome,
                    playerCount: 1
                }),
            })
        );

        if (sessionPlayId) {
            const logPlay = ctx.getState().selectedLogPlay;
            await this._sessionPlayService.updateSessionPlay(sessionPlayId, {
                players: logPlay?.players ?? [],
                userScore: logPlay?.userScore,
                userOutcome: logPlay?.userOutcome,
                playerCount: logPlay?.playerCount
            });
        }
    }

    @Action(AddPlayersToSessionPlay)
    async addPlayersToSessionPlay(
        ctx: StateContext<SessionPlayStateModel>,
        { selectedPlayers }: AddPlayersToSessionPlay,
    ) {
        const selectedLogPlay = ctx.getState().selectedLogPlay;
        const sessionPlayId = selectedLogPlay?.id;
        const currentPlayers = selectedLogPlay?.players ?? [];
        const existingUids = new Set(currentPlayers.map((p) => p.uid));
        const playersToAppend: IPlayer[] = [];

        for (const { uid: incomingUid, name } of selectedPlayers) {
            const uid =
                incomingUid != null && String(incomingUid).trim() !== ''
                    ? incomingUid
                    : `bot:${globalThis.crypto.randomUUID()}`;

            if (existingUids.has(uid)) continue;

            playersToAppend.push({
                uid,
                name,
                score: 0,
                outcome: IOutcome.LOSE,
                variantComponent: '',
            });

            existingUids.add(uid);
        }

        if (playersToAppend.length === 0) {
            return;
        }

        const nextPlayers = [...currentPlayers, ...playersToAppend];
        if (sessionPlayId) {
            await this._sessionPlayService.updateSessionPlay(sessionPlayId, {
                players: nextPlayers,
                playerCount: nextPlayers.length,
            });
        }

        return ctx.setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    players: nextPlayers,
                    playerCount: nextPlayers.length,
                }),
            }),
        );
    }

    @Action(RemovePlayerFromSessionPlay)
    async removePlayerFromSessionPlay(
        ctx: StateContext<SessionPlayStateModel>,
        { uid }: RemovePlayerFromSessionPlay,
    ) {
        const selectedLogPlay = ctx.getState().selectedLogPlay;
        const sessionPlayId = selectedLogPlay?.id;
        const currentPlayers = selectedLogPlay?.players ?? [];

        let nextPlayers = currentPlayers.filter((p) => p.uid !== uid);

        if (nextPlayers.length === currentPlayers.length) {
            return;
        }

        if (selectedLogPlay?.scoringType === IScoringType.POINTS) {
            nextPlayers = playersWithOutcomesFromScores(nextPlayers);
        }

        if (sessionPlayId) {
            await this._sessionPlayService.updateSessionPlay(sessionPlayId, {
                players: nextPlayers,
                playerCount: nextPlayers.length
            });
        }

        return ctx.setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    players: nextPlayers,
                    playerCount: nextPlayers.length
                }),
            }),
        );
    }
}
