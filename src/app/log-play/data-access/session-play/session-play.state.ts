/* eslint-disable @typescript-eslint/no-explicit-any */
import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { SessionPlayStateModel } from './session-play.types';
import {
    SearchGame,
    StartDraftSessionPlay,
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
    FetchSessionPlayDraft
} from './session-play.actions';
import { BoardGameService } from '../../../shared/services/board-game.service';
import { IGameFeatureDetails, IScoringType } from '../../../shared/types/board-game.types';
import { patch, removeItem } from '@ngxs/store/operators';
import { Timestamp } from '@angular/fire/firestore';
import { SessionPlaysService } from '../../../shared/services/session-plays.service';
import { ILogPlay } from '../../../shared/types/plays.types';
import { sessionPlayStateDefaults } from './session-play.utils';
import { VariantState } from '../../../shared/data-access/variants/variant.state';
import { ExpansionState } from '../../../shared/data-access/expansion/expansion.state';
import { IExpansion } from '../../../shared/data-access/expansion/expansion.types';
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
    static selectedGame(selectedLogPlay: Partial<ILogPlay> | undefined): string[] {
        if (!selectedLogPlay?.gameName) {
            return [];
        }

        return [selectedLogPlay.gameName];
    }

    @Selector([
        ExpansionState.expansionsById,
        SessionPlayState.selectors.selectedLogPlay
    ])
    static expansionsForGameById(
        expansionsById: (gameId: string) => Record<string, IExpansion>,
        selectedLogPlay: Partial<ILogPlay> | undefined
    ): Record<string, IExpansion> {
        return expansionsById(selectedLogPlay?.gameId || '');
    }

    @Selector([
        ExpansionState.selectors.expansionsByGameId,
        SessionPlayState.selectors.selectedLogPlay
    ])
    static expansionsForGame(
        expansionsByGameId: Record<string, IExpansion[]>,
        selectedLogPlay: Partial<ILogPlay> | undefined
    ): IExpansion[] | undefined {
        return expansionsByGameId[selectedLogPlay?.gameId || ''] || undefined;
    }

    @Selector([SessionPlayState.selectors.selectedLogPlay])
    static hasDraftSessionPlay(selectedLogPlay: Partial<ILogPlay> | undefined): boolean {
        return selectedLogPlay?.isDraft || false;
    }

    @Selector([
        SessionPlayState.selectors.selectedLogPlay,
        VariantState.selectors.variants])
    static scoringType(
        selectedLogPlay: Partial<ILogPlay> | undefined,
        variants: Record<string, IGameFeatureDetails> | undefined): IScoringType | undefined {
        if (!selectedLogPlay?.gameId) {
            return undefined;
        }

        return selectedLogPlay.scoringType ? selectedLogPlay.scoringType : variants?.[selectedLogPlay.gameId]?.scoringType;
    }

    @Selector([
        ExpansionState.expansionsById,
        SessionPlayState.selectors.selectedLogPlay
    ])
    static expansionsList(
        expansionsForGame: (gameId: string) => Record<string, IExpansion>,
        selectedLogPlay: Partial<ILogPlay> | undefined): string {

        if (!selectedLogPlay?.expansionIds || !selectedLogPlay) {
            return '';
        }

        const gameId = selectedLogPlay.gameId || '';
        const expansionsById = expansionsForGame(gameId);
        const selectedExpIds = selectedLogPlay.expansionIds || [];

        return selectedExpIds.map((e: string) => expansionsById[e]?.name).filter(Boolean).join(',');
    }

    @Selector([
        SessionPlayState.selectors.selectedLogPlay,
        VariantState.selectors.variants
    ])
    static scenariosForSelectedGame(
        selectedLogPlay: Partial<ILogPlay> | undefined,
        variants: Record<string, IGameFeatureDetails> | undefined,
    ): string[] {
        if (!selectedLogPlay || !variants) {
            return [];
        }

        const baseGameScenarios = selectedLogPlay.gameId ? variants[selectedLogPlay.gameId]?.scenarios || [] : [];
        const expScenarios = selectedLogPlay.expansionIds?.length
            ? selectedLogPlay.expansionIds.flatMap(id =>
                variants[id]?.scenarios || []
            )
            : [];

        return [
            ...baseGameScenarios,
            ...expScenarios,
        ];
    }

    @Selector([
        SessionPlayState.selectors.selectedLogPlay,
        VariantState.selectors.variants,
    ])
    static combinedFactionsForGameAndExpansions(
        selectedLogPlay: Partial<ILogPlay> | undefined,
        variants: Record<string, IGameFeatureDetails> | undefined,
    ): string[] {
        if (!selectedLogPlay || !variants) {
            return [];
        }

        // get factions from base game
        const baseGameFactions = selectedLogPlay.gameId ? variants[selectedLogPlay.gameId]?.factions || [] : [];

        // get factions from expansions
        const expFactions = selectedLogPlay.expansionIds?.length
            ? selectedLogPlay.expansionIds.flatMap(id =>
                variants[id]?.factions || []
            )
            : [];

        return [
            ...baseGameFactions,
            ...expFactions,
        ];
    }

    @Selector([
        SessionPlayState.selectors.selectedLogPlay,
        VariantState.selectors.variants,
    ])
    static combinedScenariosForGameAndExpansions(
        selectedLogPlay: Partial<ILogPlay> | undefined,
        variants: Record<string, IGameFeatureDetails> | undefined,
    ): string[] {
        if (!selectedLogPlay || !variants) {
            return [];
        }

        // get scenarios from base game
        const baseGameScenarios = selectedLogPlay.gameId ? variants[selectedLogPlay.gameId]?.scenarios || [] : [];

        // get scenarios from expansions
        const expScenarios = selectedLogPlay.expansionIds?.length
            ? selectedLogPlay.expansionIds.flatMap(id =>
                variants[id]?.scenarios || []
            )
            : [];

        return [
            ...baseGameScenarios,
            ...expScenarios,
        ];
    }

    @Selector([
        SessionPlayState.selectors.selectedLogPlay,
        VariantState.selectors.variants,
    ])
    static expansionFactions(
        selectedLogPlay: Partial<ILogPlay> | undefined,
        variants: Record<string, IGameFeatureDetails> | undefined,
    ): Record<string, string[]> {
        if (!variants || !selectedLogPlay || !selectedLogPlay.expansionIds) {
            return {};
        }

        return selectedLogPlay.expansionIds.reduce<Record<string, string[]>>(
            (acc, id) => {
                acc[id] = [...(variants[id]?.factions || [])].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
                return acc;
            },
            {}
        );
    }

    @Selector([
        SessionPlayState.selectors.selectedLogPlay,
        VariantState.selectors.variants,
    ])
    static baseGameFactions(
        selectedLogPlay: Partial<ILogPlay> | undefined,
        variants: Record<string, IGameFeatureDetails> | undefined,
    ): string[] {
        if (!variants || !selectedLogPlay || !selectedLogPlay.gameId) {
            return [];
        }

        return [...(variants[selectedLogPlay.gameId]?.factions || [])].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
    }

    @Action(SearchGame)
    async searchGame(ctx: StateContext<SessionPlayStateModel>, { query }: SearchGame) {
        const searchedGameResults = await this._boardGameService.fullTextSearch(query as string);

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

    @Action(StartDraftSessionPlay)
    async startDraftSessionPlay(
        { setState, getState }: StateContext<SessionPlayStateModel>,
        { gameId, uid }: StartDraftSessionPlay,
    ) {
        const playState = getState().selectedLogPlay;

        const gameDetails = await this._boardGameService.getBoardGameDetails(gameId);

        const selectedLogPlay: Partial<ILogPlay> = {
            gameId,
            gameName: gameDetails[0].gameName,
            gameImage: gameDetails[0].gameImage,
            categories: gameDetails[0].categories,
            mechanics: gameDetails[0].mechanics,
            yearPublished: gameDetails[0].yearPublished,
            designer: gameDetails[0].designer,
            publisher: gameDetails[0].publisher,
            // loggedDate: Timestamp.now(),
            uid,
            isDraft: true,
        };

        if (playState) {
            await this._sessionPlayService.updateSessionPlay(playState.id as string, selectedLogPlay);
        } else {
            await this._sessionPlayService.addSessionPlay(selectedLogPlay);
        }

        return setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch(selectedLogPlay),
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

        return this._sessionPlayService.addSessionPlay(getState().selectedLogPlay as ILogPlay);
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

    @Action(FetchPersonalBestScoreForGame)
    async fetchPersonalBestScoreForGame({ setState }: StateContext<SessionPlayStateModel>, { uid, gameId }: FetchPersonalBestScoreForGame) {
        const data = await this._sessionPlayService.getHighestScoreForGameByUser(gameId, uid);

        return setState(
            patch<SessionPlayStateModel>({
                personalBestScore: data?.score || 0,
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
        const play = await this._sessionPlayService.getSessionPlayForId(id);

        return ctx.patchState({
            selectedLogPlay: play,
        });
    }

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
}
