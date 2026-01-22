/* eslint-disable @typescript-eslint/no-explicit-any */
import { Action, Selector, SelectorOptions, State, StateContext, Store } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { IRecentPlay, LogPlayStateModel } from './log-play.types';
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
    FetchPlay
} from './log-play.actions';
import { BoardGameService } from '../../../shared/services/board-game.service';
import { of, switchMap, tap } from 'rxjs';
import { IGameBoardDetail, IGameFeatureDetails } from '../../../shared/types/board-game.types';
import { patch, removeItem } from '@ngxs/store/operators';
import { GameFeaturesService } from '../../../shared/services/game-features.service';
import { Timestamp } from '@angular/fire/firestore';
import { SessionPlaysService } from '../../../shared/services/session-plays.service';
import { ILogPlay, IOutcome } from '../../../shared/types/plays.types';
import { logPlayStateDefaults } from './log-play.utils';
import { keyBy as _keyBy } from 'lodash';

@SelectorOptions({ injectContainerState: false })
@State<LogPlayStateModel>({
    name: logPlayStateDefaults.sliceName,
    defaults: logPlayStateDefaults.defaults
})
@Injectable()
export class LogPlayState {
    private _boardGameService = inject(BoardGameService);
    private _gameFeaturesService = inject(GameFeaturesService);
    private _logPlayService = inject(SessionPlaysService);
    private _store = inject(Store);

    @Selector()
    static searchedGameResults(state: LogPlayStateModel) {
        return state.searchedGameResults;
    }

    @Selector()
    static expansionsApi(state: LogPlayStateModel) {
        return state.expansionsApi;
    }

    @Selector()
    static selectedLogPlay(state: LogPlayStateModel): ILogPlay | undefined {
        return state?.selectedLogPlay;
    }

    @Selector()
    static recentPlays(state: LogPlayStateModel): IRecentPlay[] | undefined {
        return state?.recentPlays;
    }

    @Selector()
    static gameFeatureDetails(
        state: LogPlayStateModel,
    ): Record<string, IGameFeatureDetails> | undefined {
        return state?.gameFeatureDetails;
    }

    @Selector([LogPlayState.selectedLogPlay])
    static selectedGame(selectedLogPlay: ILogPlay | undefined): string[] {
        if (!selectedLogPlay?.gameName) {
            return [];
        }

        return [selectedLogPlay.gameName];
    }

    @Selector([LogPlayState.expansionsApi])
    static expansionsById(expansionsApi: IGameBoardDetail[] | undefined): Record<string, IGameBoardDetail> {
        return _keyBy(expansionsApi || [], (expansion) => expansion.id);
    }

    @Selector([
        LogPlayState.selectedLogPlay,
        LogPlayState.gameFeatureDetails,
    ])
    static scenariosForSelectedGame(
        selectedLogPlay: ILogPlay | undefined,
        gameFeatureDetails: Record<string, IGameFeatureDetails> | undefined,
    ): string[] {
        if (!selectedLogPlay || !gameFeatureDetails) {
            return [];
        }

        const baseGameScenarios = gameFeatureDetails[selectedLogPlay.gameId]?.scenarios || [];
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
        LogPlayState.selectedLogPlay,
        LogPlayState.gameFeatureDetails])
    static gameFeatureDetailsForGame(
        logPlay: ILogPlay | undefined,
        gameFeatureDetails: Record<string, IGameFeatureDetails> | undefined,
    ) {
        if (!logPlay || !gameFeatureDetails) {
            return;
        }

        return gameFeatureDetails?.[logPlay.gameId];
    }

    @Action(SearchGame)
    async searchGame(ctx: StateContext<LogPlayStateModel>, { query }: SearchGame) {
        const searchedGameResults = await this._boardGameService.fullTextSearch(query as string);

        return ctx.patchState({
            searchedGameResults,
        });
    }

    @Action(FetchExpansionsForGame)
    fetchExpansionsForGame(ctx: StateContext<LogPlayStateModel>, { id }: FetchExpansionsForGame) {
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
        { setState }: StateContext<LogPlayStateModel>,
        { id }: FetchFeatureGameDetails,
    ) {
        return this._boardGameService.getGameFeaturesFromAI(id).pipe(
            tap((res) => {
                setState(
                    patch<LogPlayStateModel>({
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
        { setState }: StateContext<LogPlayStateModel>,
        { id }: FetchGameFeatureDetailsFromFirestore,
    ) {
        return this._gameFeaturesService.getGameFeatures(id).pipe(
            switchMap((res) => {
                if (res === null) {
                    return this._store.dispatch(new FetchFeatureGameDetails(id));
                }

                setState(
                    patch<LogPlayStateModel>({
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
        { setState }: StateContext<LogPlayStateModel>,
        { gameId, uid }: SetSelectedGame,
    ) {
        const gameDetails = await this._boardGameService.getBoardGameDetails(gameId);

        return setState(
            patch<LogPlayStateModel>({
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
        { setState }: StateContext<LogPlayStateModel>,
        { data }: SetSelectedExpansion,
    ) {
        return setState(
            patch<LogPlayStateModel>({
                selectedLogPlay: patch({
                    expansionIds: data
                }),
            }),
        );
    }

    @Action(SetSelectFaction)
    setSelectFaction({ setState }: StateContext<LogPlayStateModel>, { name }: SetSelectFaction) {
        return setState(
            patch<LogPlayStateModel>({
                selectedLogPlay: patch({
                    faction: name,
                }),
            }),
        );
    }

    @Action(SetSelectedScenario)
    setSelectedScenario(
        { setState }: StateContext<LogPlayStateModel>,
        { name }: SetSelectedScenario,
    ) {
        return setState(
            patch<LogPlayStateModel>({
                selectedLogPlay: patch({
                    scenario: name,
                }),
            }),
        );
    }

    @Action(SetSelectedOutcome)
    selectedOutcome(
        { setState }: StateContext<LogPlayStateModel>,
        { outcome }: SetSelectedOutcome,
    ) {
        return setState(
            patch<LogPlayStateModel>({
                selectedLogPlay: patch({
                    outcome,
                }),
            }),
        );
    }

    @Action(SetSelectedScore)
    setSelectedScore(
        { setState }: StateContext<LogPlayStateModel>,
        { score }: SetSelectedScore,
    ) {
        return setState(
            patch<LogPlayStateModel>({
                selectedLogPlay: patch({
                    score,
                }),
            }),
        );
    }

    @Action(SetSelectedDate)
    setSelectedDate(
        { setState }: StateContext<LogPlayStateModel>,
        { date }: SetSelectedDate,
    ) {
        return setState(
            patch<LogPlayStateModel>({
                selectedLogPlay: patch({
                    loggedDate: Timestamp.fromDate(date),
                }),
            }),
        );
    }

    @Action(SetNotes)
    setNotes(
        { setState }: StateContext<LogPlayStateModel>,
        { notes }: SetNotes,
    ) {
        return setState(
            patch<LogPlayStateModel>({
                selectedLogPlay: patch({
                    notes,
                }),
            }),
        );
    }

    @Action(LogPlay)
    logPlay({ getState, setState }: StateContext<LogPlayStateModel>) {
        setState(
            patch<LogPlayStateModel>({
                selectedLogPlay: patch({
                    playerCount: 1,
                }),
            }),
        );

        return this._logPlayService.addLogPlay(getState().selectedLogPlay as ILogPlay);
    }

    @Action(FetchedRecentPlayedGames)
    async fetchedRecentPlayedGames({ setState }: StateContext<LogPlayStateModel>, { uid, limit }: FetchedRecentPlayedGames) {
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
            patch<LogPlayStateModel>({
                recentPlays: groupedByGame,
            }),
        );
    }

    @Action(ResetLogPlayState)
    resetLogPlayState(ctx: StateContext<LogPlayStateModel>) {
        return ctx.patchState(logPlayStateDefaults.defaults);
    }

    @Action(ResetSearchResults)
    resetSearchResults(ctx: StateContext<LogPlayStateModel>) {
        return ctx.patchState({
            searchedGameResults: undefined
        });
    }

    @Action(RemoveSelectedGame)
    removeSelectedGame(ctx: StateContext<LogPlayStateModel>) {
        return ctx.setState(
            patch<LogPlayStateModel>({
                selectedLogPlay: patch({
                    gameName: undefined,
                    gameImage: undefined,
                    categories: undefined,
                    mechanics: undefined,
                    yearPublished: undefined,
                    designer: undefined,
                    publisher: undefined
                }),
            }),
        );
    }

    @Action(RemoveSelectedExpansion)
    removeSelectedExpansion(ctx: StateContext<LogPlayStateModel>, { keyword }: RemoveSelectedExpansion) {
        console.log(keyword);
        return ctx.setState(
            patch<LogPlayStateModel>({
                selectedLogPlay: patch({
                    expansionIds: removeItem<string>(id => id === keyword),
                }),
            }),
        );
    }

    @Action(FetchPlay)
    async fetchPlay(ctx: StateContext<LogPlayStateModel>, { id }: FetchPlay) {
        const play = await this._logPlayService.getSessionPlayForId(id);

        return ctx.patchState({
            selectedLogPlay: play,
        });
    }

    @Action(SetSessionPlayByProperty)
    async setSessionPlayByProperty(ctx: StateContext<LogPlayStateModel>, { id, value, property }: SetSessionPlayByProperty) {
        await this._logPlayService.updateSessionPlay(id, {
            [property]: value
        });

        // return ctx.setState(
        //     patch<LogPlayStateModel>({
        //         sessionPlay: patch({
        //             [property]: value,
        //         }),
        //     }),
        // );
    }
}
