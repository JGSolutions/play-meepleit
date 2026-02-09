/* eslint-disable @typescript-eslint/no-explicit-any */
import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext, Store } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { SessionPlayStateModel } from './session-play.types';
import {
    FetchExpansionsForGame,
    FetchGameFeatureDetailsFromFirestore,
    FetchFeatureGameDetails,
    SearchGame,
    SetSelectedGame,
    SetSelectedExpansion,
    SetSelectFaction,
    SetSelectedScenario,
    SetSelectedOutcome,
    LogPlay,
    ResetLogPlayState,
    SetSelectedDate,
    SetSelectedScore,
    FetchedRecentPlayedGames,
    ResetSearchResults,
    RemoveSelectedGame,
    RemoveSelectedExpansion,
    SetNotes,
    SetSessionPlayByProperty,
    FetchPlay,
    SetScoreType,
    FetchPersonalBestScoreForGame,
    ResetExpansionApiState,
    AddFaction,
    EditFaction
} from './session-play.actions';
import { BoardGameService } from '../../../shared/services/board-game.service';
import { of, switchMap, tap } from 'rxjs';
import { IGameBoardDetail, IGameFeatureDetails } from '../../../shared/types/board-game.types';
import { patch, removeItem } from '@ngxs/store/operators';
import { GameFeaturesService } from '../../../shared/services/game-features.service';
import { Timestamp } from '@angular/fire/firestore';
import { SessionPlaysService } from '../../../shared/services/session-plays.service';
import { ILogPlay, IOutcome } from '../../../shared/types/plays.types';
import { sessionPlayStateDefaults } from './session-play.utils';
import { keyBy as _keyBy } from 'lodash';

@SelectorOptions({ injectContainerState: false })
@State<SessionPlayStateModel>({
    name: sessionPlayStateDefaults.sliceName,
    defaults: sessionPlayStateDefaults.defaults
})
@Injectable()
export class SessionPlayState {
    private _boardGameService = inject(BoardGameService);
    private _gameFeaturesService = inject(GameFeaturesService);
    private _logPlayService = inject(SessionPlaysService);
    private _store = inject(Store);

    public static selectors = createPropertySelectors<SessionPlayStateModel>(SessionPlayState);

    @Selector([SessionPlayState.selectors.selectedLogPlay])
    static selectedGame(selectedLogPlay: Partial<ILogPlay> | undefined): string[] {
        if (!selectedLogPlay?.gameName) {
            return [];
        }

        return [selectedLogPlay.gameName];
    }

    @Selector([SessionPlayState.selectors.expansionsApi])
    static expansionsById(expansionsApi: IGameBoardDetail[] | undefined): Record<string, IGameBoardDetail> {
        return _keyBy(expansionsApi || [], (expansion) => expansion.id);
    }

    @Selector([SessionPlayState.expansionsById, SessionPlayState.selectors.selectedLogPlay])
    static expansionsList(
        expansionsById: Record<string, IGameBoardDetail>,
        selectedLogPlay: Partial<ILogPlay> | undefined): string {
        if (!expansionsById || !selectedLogPlay?.expansionIds) {
            return '';
        }

        const expIds = selectedLogPlay.expansionIds || [];

        return expIds.map((e: string) => expansionsById[e]?.name).filter(Boolean).join(',');
    }

    @Selector([
        SessionPlayState.selectors.selectedLogPlay,
        SessionPlayState.selectors.gameFeatureDetails,
    ])
    static scenariosForSelectedGame(
        selectedLogPlay: Partial<ILogPlay> | undefined,
        gameFeatureDetails: Record<string, IGameFeatureDetails> | undefined,
    ): string[] {
        if (!selectedLogPlay || !gameFeatureDetails) {
            return [];
        }

        const baseGameScenarios = selectedLogPlay.gameId ? gameFeatureDetails[selectedLogPlay.gameId]?.scenarios || [] : [];
        const expScenarios = selectedLogPlay.expansionIds?.length
            ? selectedLogPlay.expansionIds.flatMap(id =>
                gameFeatureDetails[id]?.scenarios || []
            )
            : [];

        return [
            ...baseGameScenarios,
            ...expScenarios,
        ];
    }

    @Selector([
        SessionPlayState.selectors.selectedLogPlay,
        SessionPlayState.selectors.gameFeatureDetails,
    ])
    static combinedFactionsForGameAndExpansions(
        selectedLogPlay: Partial<ILogPlay> | undefined,
        gameFeatureDetails: Record<string, IGameFeatureDetails> | undefined,
    ): string[] {
        if (!selectedLogPlay || !gameFeatureDetails) {
            return [];
        }

        // get factions from base game
        const baseGameFactions = selectedLogPlay.gameId ? gameFeatureDetails[selectedLogPlay.gameId]?.factions || [] : [];

        // get factions from expansions
        const expFactions = selectedLogPlay.expansionIds?.length
            ? selectedLogPlay.expansionIds.flatMap(id =>
                gameFeatureDetails[id]?.factions || []
            )
            : [];

        return [
            ...baseGameFactions,
            ...expFactions,
        ];
    }

    @Selector([
        SessionPlayState.selectors.selectedLogPlay,
        SessionPlayState.selectors.gameFeatureDetails,
    ])
    static combinedScenariosForGameAndExpansions(
        selectedLogPlay: Partial<ILogPlay> | undefined,
        gameFeatureDetails: Record<string, IGameFeatureDetails> | undefined,
    ): string[] {
        if (!selectedLogPlay || !gameFeatureDetails) {
            return [];
        }

        // get scenarios from base game
        const baseGameScenarios = selectedLogPlay.gameId ? gameFeatureDetails[selectedLogPlay.gameId]?.scenarios || [] : [];

        // get scenarios from expansions
        const expScenarios = selectedLogPlay.expansionIds?.length
            ? selectedLogPlay.expansionIds.flatMap(id =>
                gameFeatureDetails[id]?.scenarios || []
            )
            : [];

        return [
            ...baseGameScenarios,
            ...expScenarios,
        ];
    }

    @Selector([
        SessionPlayState.selectors.selectedLogPlay,
        SessionPlayState.selectors.gameFeatureDetails])
    static gameFeatureDetailsForGame(
        logPlay: Partial<ILogPlay> | undefined,
        gameFeatureDetails: Record<string, IGameFeatureDetails> | undefined,
    ) {
        if (!logPlay || !gameFeatureDetails || !logPlay.gameId) {
            return;
        }

        return gameFeatureDetails?.[logPlay.gameId];
    }

    @Action(SearchGame)
    async searchGame(ctx: StateContext<SessionPlayStateModel>, { query }: SearchGame) {
        const searchedGameResults = await this._boardGameService.fullTextSearch(query as string);

        return ctx.patchState({
            searchedGameResults,
        });
    }

    @Action(FetchExpansionsForGame)
    fetchExpansionsForGame(ctx: StateContext<SessionPlayStateModel>, { id }: FetchExpansionsForGame) {
        return this._boardGameService.getExpansionsForGame(id).pipe(
            tap((res) => {
                const filtered = res.results.filter((expansion: any) => {
                    const name = expansion.name?.toLowerCase() || '';
                    return !name.includes('promo') && !name.includes('cards') && !name.includes('pack');
                });

                return ctx.patchState({
                    expansionsApi: filtered,
                });
            }),
        );
    }

    @Action(FetchFeatureGameDetails)
    fetchFeatureGameDetails(
        { setState }: StateContext<SessionPlayStateModel>,
        { id }: FetchFeatureGameDetails,
    ) {
        return this._boardGameService.getGameFeaturesFromAI(id).pipe(
            tap((res) => {
                setState(
                    patch<SessionPlayStateModel>({
                        gameFeatureDetails: patch({
                            [id]: res,
                        }),
                        selectedLogPlay: patch({
                            scoringType: res.scoringType,
                        }),
                    }),
                );

                this._gameFeaturesService.saveGameFeatures(id, res).subscribe();
            }),
        );
    }

    @Action(FetchGameFeatureDetailsFromFirestore)
    fetchGameFeatureDetailsFromFirestore(
        { setState }: StateContext<SessionPlayStateModel>,
        { id }: FetchGameFeatureDetailsFromFirestore,
    ) {
        return this._gameFeaturesService.getGameFeatures(id).pipe(
            switchMap((res) => {
                if (res === null) {
                    return this._store.dispatch(new FetchFeatureGameDetails(id));
                }

                setState(
                    patch<SessionPlayStateModel>({
                        gameFeatureDetails: patch({
                            [id]: res,
                        }),
                        selectedLogPlay: patch({
                            scoringType: res.scoringType,
                        }),
                    }),
                );

                return of(null);
            }),
        );
    }

    @Action(SetSelectedGame)
    async setSelectedGame(
        { setState }: StateContext<SessionPlayStateModel>,
        { gameId, uid }: SetSelectedGame,
    ) {
        const gameDetails = await this._boardGameService.getBoardGameDetails(gameId);

        return setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    gameId,
                    gameName: gameDetails[0].gameName,
                    gameImage: gameDetails[0].gameImage,
                    categories: gameDetails[0].categories,
                    mechanics: gameDetails[0].mechanics,
                    yearPublished: gameDetails[0].yearPublished,
                    designer: gameDetails[0].designer,
                    publisher: gameDetails[0].publisher,
                    loggedDate: Timestamp.now(),
                    outcome: IOutcome.WIN,
                    uid
                }),
            }),
        );
    }

    @Action(SetSelectedExpansion)
    setSelectedExpansion(
        { setState }: StateContext<SessionPlayStateModel>,
        { data }: SetSelectedExpansion,
    ) {
        return setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    expansionIds: data
                }),
            }),
        );
    }

    @Action(SetSelectFaction)
    setSelectFaction({ setState }: StateContext<SessionPlayStateModel>, { name }: SetSelectFaction) {
        return setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    faction: name,
                }),
            }),
        );
    }

    @Action(AddFaction)
    addFaction({ getState, setState }: StateContext<SessionPlayStateModel>, { gameId, factionName, property }: AddFaction) {
        const prop = property as keyof Pick<IGameFeatureDetails, 'factions' | 'scenarios'>;
        return this._gameFeaturesService.addGameFeature(gameId, factionName, prop).pipe(
            tap(() => {
                const state = getState();
                const currentFeatures = state.gameFeatureDetails?.[gameId];

                if (currentFeatures) {
                    setState(
                        patch<SessionPlayStateModel>({
                            gameFeatureDetails: patch({
                                [gameId]: patch({
                                    [prop]: [...currentFeatures[prop], factionName]
                                })
                            })
                        })
                    );
                }
            })
        );
    }

    @Action(EditFaction)
    editFaction({ getState, setState }: StateContext<SessionPlayStateModel>, { gameId, oldFactionName, newFactionName, property }: EditFaction) {
        const prop = property as keyof Pick<IGameFeatureDetails, 'factions' | 'scenarios'>;
        return this._gameFeaturesService.editGameFeature(gameId, oldFactionName, newFactionName, prop).pipe(
            tap(() => {
                const state = getState();
                const currentFeatures = state.gameFeatureDetails?.[gameId];
                if (currentFeatures) {
                    const updatedFactions = currentFeatures[prop].filter(f => f !== oldFactionName);
                    if (!updatedFactions.includes(newFactionName)) {
                        updatedFactions.push(newFactionName);
                    }

                    setState(
                        patch<SessionPlayStateModel>({
                            gameFeatureDetails: patch({
                                [gameId]: patch({
                                    [prop]: updatedFactions
                                })
                            })
                        })
                    );
                }
            })
        );
    }

    @Action(SetSelectedScenario)
    setSelectedScenario(
        { setState }: StateContext<SessionPlayStateModel>,
        { name }: SetSelectedScenario,
    ) {
        return setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    scenario: name,
                }),
            }),
        );
    }

    @Action(SetSelectedOutcome)
    selectedOutcome(
        { setState }: StateContext<SessionPlayStateModel>,
        { outcome }: SetSelectedOutcome,
    ) {
        return setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    outcome,
                }),
            }),
        );
    }

    @Action(SetSelectedScore)
    setSelectedScore(
        { setState }: StateContext<SessionPlayStateModel>,
        { score }: SetSelectedScore,
    ) {
        return setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    score,
                }),
            }),
        );
    }

    @Action(SetSelectedDate)
    setSelectedDate(
        { setState }: StateContext<SessionPlayStateModel>,
        { date }: SetSelectedDate,
    ) {
        return setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    loggedDate: Timestamp.fromDate(date),
                }),
            }),
        );
    }

    @Action(SetNotes)
    setNotes(
        { setState }: StateContext<SessionPlayStateModel>,
        { notes }: SetNotes,
    ) {
        return setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    notes,
                }),
            }),
        );
    }

    @Action(LogPlay)
    logPlay({ getState, setState }: StateContext<SessionPlayStateModel>) {
        setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    playerCount: 1,
                }),
            }),
        );

        return this._logPlayService.addLogPlay(getState().selectedLogPlay as ILogPlay);
    }

    @Action(SetScoreType)
    setScoreType({ setState }: StateContext<SessionPlayStateModel>, { scoreType }: SetScoreType) {
        setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    scoringType: scoreType,
                }),
            }),
        );
    }

    @Action(FetchedRecentPlayedGames)
    async fetchedRecentPlayedGames({ setState }: StateContext<SessionPlayStateModel>, { uid, limit }: FetchedRecentPlayedGames) {
        const data = await this._logPlayService.fetchRecentPlays(uid, limit);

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

    @Action(FetchPersonalBestScoreForGame)
    async fetchPersonalBestScoreForGame({ setState }: StateContext<SessionPlayStateModel>, { uid, gameId }: FetchPersonalBestScoreForGame) {
        const data = await this._logPlayService.getHighestScoreForGameByUser(gameId, uid);

        return setState(
            patch<SessionPlayStateModel>({
                personalBestScore: data?.score || 0,
            }),
        );
    }

    @Action(ResetExpansionApiState)
    resetExpansionApiState(ctx: StateContext<SessionPlayStateModel>) {
        return ctx.patchState({
            expansionsApi: undefined
        });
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

    @Action(RemoveSelectedGame)
    removeSelectedGame(ctx: StateContext<SessionPlayStateModel>) {
        return ctx.setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    gameName: undefined,
                    gameImage: undefined,
                    categories: undefined,
                    mechanics: undefined,
                    yearPublished: undefined,
                    designer: undefined,
                    publisher: undefined,
                    expansionIds: undefined
                }),
            }),
        );
    }

    @Action(RemoveSelectedExpansion)
    removeSelectedExpansion(ctx: StateContext<SessionPlayStateModel>, { keyword }: RemoveSelectedExpansion) {
        return ctx.setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    expansionIds: removeItem<string>(id => id === keyword),
                }),
            }),
        );
    }

    @Action(FetchPlay)
    async fetchPlay(ctx: StateContext<SessionPlayStateModel>, { id }: FetchPlay) {
        const play = await this._logPlayService.getSessionPlayForId(id);

        return ctx.patchState({
            selectedLogPlay: play,
        });
    }

    @Action(SetSessionPlayByProperty)
    async setSessionPlayByProperty(ctx: StateContext<SessionPlayStateModel>, { id, value, property }: SetSessionPlayByProperty) {
        await this._logPlayService.updateSessionPlay(id, {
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
}
