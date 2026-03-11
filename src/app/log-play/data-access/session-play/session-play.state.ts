/* eslint-disable @typescript-eslint/no-explicit-any */
import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { ISelectedExpansion, SessionPlayStateModel } from './session-play.types';
import {
    SearchGame,
    StartDraftSessionPlay,
    SetSelectedScenario,
    LogPlay,
    ResetLogPlayState,
    FetchedRecentPlayedGames,
    ResetSearchResults,
    RemoveSelectedExpansion,
    SetSessionPlayByProperty,
    FetchPlay,
    FetchPersonalBestScoreForGame,
    FetchSessionPlayDraft,
    RemoveSessionPlay,
    SetVariantComponents,
    RemoveVariantComponent
} from './session-play.actions';
import { BoardGameService } from '../../../shared/services/board-game.service';
import { IGameFeatureDetails, IScoringType } from '../../../shared/types/board-game.types';
import { append, patch, removeItem } from '@ngxs/store/operators';
import { SessionPlaysService } from '../../../shared/services/session-plays.service';
import { ILogPlay, IOutcome } from '../../../shared/types/plays.types';
import { sessionPlayStateDefaults } from './session-play.utils';
import { VariantState } from '../../../shared/data-access/variants/variant.state';
import { IVariant } from '../../../shared/data-access/variants/variant.types';
import { ExpansionState } from '../../../shared/data-access/expansion/expansion.state';
import { IExpansion } from '../../../shared/data-access/expansion/expansion.types';
import { Timestamp } from '@angular/fire/firestore';
import { IOptionsListContent } from '../../../shared/ui/options-list/options-list-content.types';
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

    /** Resolves variantComponents (doc IDs) to full IVariant[] so you get type, source, name without looking up by name. */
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
    static variantOptionsList(
        selectedLogPlay: Partial<ILogPlay> | undefined,
        getVariantsForGame: (gameId: string) => IVariant[] | undefined,
    ): IOptionsListContent[] {
        const gameId = selectedLogPlay?.gameId;
        if (!gameId) return [];

        const variants = getVariantsForGame(gameId);
        return variants?.map((v) => ({ id: v.docId ?? v.name, name: v.name })) ?? [];
    }

    @Selector([
        ExpansionState.expansionsById,
        SessionPlayState.selectors.selectedLogPlay
    ])
    static selectedExpansionList(
        expansionsById: (gameId: string) => Record<string, IExpansion>,
        selectedLogPlay: Partial<ILogPlay> | undefined
    ): ISelectedExpansion[] {
        const selectedExpansions = selectedLogPlay?.expansionIds;

        if (!selectedExpansions) {
            return [];
        }

        return selectedExpansions.map((id) => {
            return {
                id,
                name: expansionsById(id)[id]?.name
            }
        });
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
            expansionIds: [],
            designer: gameDetails[0].designer ?? '',
            publisher: gameDetails[0].publisher ?? '',
            loggedDate: Timestamp.now(),
            scoringType: IScoringType.POINTS,
            outcome: IOutcome.WIN,
            uid,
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

    /**
     * deprecated
     * 
     * @returns 
     */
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
        const newVariantComponents = [...current, ...itemsToAppend];

        await this._sessionPlayService.updateSessionPlay(id, {
            variantComponents: newVariantComponents
        });

        return ctx.setState(
            patch<SessionPlayStateModel>({
                selectedLogPlay: patch({
                    variantComponents: append<string>(itemsToAppend),
                }),
            }),
        );
    }

    @Action(RemoveVariantComponent)
    async removeVariantComponent(ctx: StateContext<SessionPlayStateModel>, { id, value }: RemoveVariantComponent) {
        const current = ctx.getState().selectedLogPlay?.variantComponents ?? [];
        const newVariantComponents = current.filter((item) => item !== value);

        await this._sessionPlayService.updateSessionPlay(id, {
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
}
