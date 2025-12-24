/* eslint-disable @typescript-eslint/no-explicit-any */
import { Action, Selector, SelectorOptions, State, StateContext, Store } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { LogPlayStateModel } from './log-play.types';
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
    SetSelectedSolo,
    LogPlay,
} from './log-play.actions';
import { BoardGameService } from '../../../shared/services/board-game.service';
import { of, switchMap, tap } from 'rxjs';
import { IGameFeatureDetails } from '../../../shared/types/board-game.types';
import { patch } from '@ngxs/store/operators';
import { GameFeaturesService } from '../../../shared/services/game-features.service';
import { serverTimestamp, Timestamp } from '@angular/fire/firestore';
import { LogPlayService } from '../../../shared/services/log-play.service';
import { ILogPlayExpansion, ILogPlayGame } from '../../../shared/types/log-play.types';
import { francAll } from 'franc-min';

@SelectorOptions({ injectContainerState: false })
@State<LogPlayStateModel>({
    name: 'logPlay',
    defaults: {
        searchedGameResults: undefined,
        expansionsApi: undefined,
        gameFeatureDetails: undefined,
        selectedLogPlay: {
            game: undefined,
            expansion: null,
            faction: null,
            scenario: null,
            isSolo: undefined,
            won: undefined,
            loggedDate: undefined,
            uid: undefined
        },
    },
})
@Injectable()
export class LogPlayState {
    private _boardGameService = inject(BoardGameService);
    private _gameFeaturesService = inject(GameFeaturesService);
    private _logPlayService = inject(LogPlayService);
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
    static gameFeatureDetails(
        state: LogPlayStateModel,
    ): Record<string, IGameFeatureDetails> | undefined {
        return state?.gameFeatureDetails;
    }

    @Selector()
    static selectedLogPlayGame(state: LogPlayStateModel): ILogPlayGame | undefined {
        return state?.selectedLogPlay?.game;
    }

    @Selector()
    static selectedLogPlayExpansion(state: LogPlayStateModel): ILogPlayExpansion | null {
        return state?.selectedLogPlay?.expansion;
    }

    @Selector()
    static selectedLogPlayFaction(state: LogPlayStateModel): string | null {
        return state?.selectedLogPlay?.faction;
    }

    @Selector()
    static selectedLogPlayScenario(state: LogPlayStateModel): string | null {
        return state?.selectedLogPlay?.scenario;
    }

    @Selector([
        LogPlayState.searchedGameResults,
    ])
    static findSearchedGame(
        searchedGameResults: any[] | undefined,
    ): any | undefined {
        return (id: string) => {
            if (!searchedGameResults) {
                return;
            }

            return searchedGameResults.find((res) => res.id === id);
        }
    }

    @Selector([
        LogPlayState.selectedLogPlayGame,
        LogPlayState.selectedLogPlayExpansion,
        LogPlayState.gameFeatureDetails,
    ])
    static scenariosForSelectedGame(
        logPlayGame: ILogPlayGame | undefined,
        selectedLogPlayExpansion: ILogPlayExpansion | null,
        gameFeatureDetails: Record<string, IGameFeatureDetails> | undefined,
    ): string[] {
        if (!logPlayGame || !selectedLogPlayExpansion || !gameFeatureDetails) {
            return [];
        }

        return [
            ...gameFeatureDetails[logPlayGame.id].scenarios,
            ...gameFeatureDetails[selectedLogPlayExpansion.id].scenarios,
        ];
    }

    @Selector([LogPlayState.selectedLogPlayGame, LogPlayState.gameFeatureDetails])
    static gameFeatureDetailsForGame(
        game: ILogPlayGame | undefined,
        gameFeatureDetails: Record<string, IGameFeatureDetails> | undefined,
    ) {
        if (!game || !gameFeatureDetails) {
            return;
        }

        return gameFeatureDetails?.[game.id];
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
                const excludePattern = /\b(promo|cards)\b/i;
                const filtered = res.results.filter((expansion: any) => {
                    const name = expansion.name || '';

                    // Filter out promo/cards
                    if (excludePattern.test(name)) {
                        return false;
                    }

                    const detected = francAll(name, { minLength: 3 });

                    if (detected.length > 0) {
                        const topLanguage = detected[0][0];
                        return topLanguage === 'eng' || topLanguage === 'und';
                    }

                    return true;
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
                    }),
                );

                return of(null);
            }),
        );
    }

    @Action(SetSelectedGame)
    setSelectedGame(
        { setState }: StateContext<LogPlayStateModel>,
        { data, uid }: SetSelectedGame,
    ) {
        return setState(
            patch<LogPlayStateModel>({
                selectedLogPlay: patch({
                    game: data,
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
                    expansion: data,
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
                    won: outcome,
                }),
            }),
        );
    }

    @Action(SetSelectedSolo)
    selectedSolo({ setState }: StateContext<LogPlayStateModel>, { value }: SetSelectedSolo) {
        return setState(
            patch<LogPlayStateModel>({
                selectedLogPlay: patch({
                    isSolo: value,
                }),
            }),
        );
    }

    @Action(LogPlay)
    logPlay({ getState, setState }: StateContext<LogPlayStateModel>) {
        setState(
            patch<LogPlayStateModel>({
                selectedLogPlay: patch({
                    loggedDate: serverTimestamp() as Timestamp
                }),
            }),
        );

        return this._logPlayService.addLogPlay(getState().selectedLogPlay);
    }
}
