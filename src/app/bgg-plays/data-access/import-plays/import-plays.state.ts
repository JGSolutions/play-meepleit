import { inject, Injectable } from '@angular/core';
import { Action, createPropertySelectors, Selector, State, StateContext } from '@ngxs/store';
import { patch } from '@ngxs/store/operators';
import { IBGGPlay, IBGGPlayer, IImportedPlay, ImportPlaysStateModel, importPlaysStateDefaults, IBoardGameInfo } from './import-plays.types';
import {
    SyncBggPlaysFailure,
    SetBggUsername,
    SetSelectedBggPlays,
    ResetImportState,
    ImportBggPlays,
    GetBoardGameInfo,
    ImportSelectedPlays,
    GetAlreadyImportedBggIds
} from './import-plays.actions';
import { ImportPlaysService } from './import-plays.service';
import { BoardGameService } from '../../../shared/services/board-game.service';
import { map } from 'rxjs/operators';
import { ILogPlay, IOutcome, IPlayer } from '../../../shared/types/plays.types';
import { UserState } from '../../../shared/data-access/user/user.state';
import { IUser } from '../../../shared/data-access/user/user.types';
import { Timestamp } from '@angular/fire/firestore';
import { IScoringType } from '../../../shared/types/board-game.types';
@State<ImportPlaysStateModel>({
    name: 'importPlays',
    defaults: importPlaysStateDefaults
})
@Injectable()
export class ImportPlaysState {
    private _importPlaysService = inject(ImportPlaysService);
    private _boardGameService = inject(BoardGameService);

    public static selectors = createPropertySelectors<ImportPlaysStateModel>(ImportPlaysState);

    @Selector([
        ImportPlaysState.selectors.importedPlays,
        ImportPlaysState.selectors.bggUsername,
        ImportPlaysState.selectors.alreadyImportedBggIds,
        UserState.userState
    ])
    static importedPlaysFromBGG(
        importedPlays: IBGGPlay[] | undefined,
        bggUsername: string | null,
        alreadyImportedBggIds: number[],
        user: IUser | null | undefined
    ): IImportedPlay[] | undefined {
        if (!importedPlays) {
            return;
        }

        return importedPlays.map((bgg: IBGGPlay) => {
            const rawPlayers = bgg.players?.player;
            const players: IBGGPlayer[] = !rawPlayers
                ? []
                : Array.isArray(rawPlayers) ? rawPlayers : [rawPlayers];

            const userPlayer = players.find((player) => player.username === bggUsername);

            return {
                bggPlayId: bgg.id,
                date: bgg.date,
                gameName: bgg.item.name,
                bggId: bgg.item.objectid,
                notes: bgg.comments,
                disable: !userPlayer,
                alreadyImported: alreadyImportedBggIds.includes(bgg.id),
                players: players.map((player: IBGGPlayer): IPlayer => ({
                    uid: player.username === bggUsername ? (user?.uid as string) : '',
                    name: player.username === bggUsername ? user?.displayName : player.name,
                    score: player.score ?? 0,
                    outcome: player.win === 1 ? IOutcome.WIN : IOutcome.LOSE,
                    variantComponent: ''
                }))
            }
        });
    }

    @Selector([
        ImportPlaysState.importedPlaysFromBGG
    ])
    static getUniqueGames(
        importedPlays: { bggId: string; gameName: string }[] | undefined,
    ): { id: string; gameName: string }[] | undefined {
        if (!importedPlays) {
            return;
        }

        const seen = new Map<string, { id: string; gameName: string }>();
        for (const play of importedPlays) {
            if (!seen.has(play.bggId)) {
                seen.set(play.bggId, { id: play.bggId, gameName: play.gameName });
            }
        }
        return [...seen.values()];
    }

    @Selector([ImportPlaysState.importedPlaysFromBGG])
    static importedPlaysById(
        importedPlays: IImportedPlay[] | undefined
    ): Record<string, IImportedPlay> | undefined {
        if (!importedPlays) {
            return;
        }

        return importedPlays.reduce((acc, play) => {
            acc[play.bggPlayId] = play;
            return acc;
        }, {} as Record<string, IImportedPlay>);
    }

    @Selector([
        ImportPlaysState.importedPlaysById,
        ImportPlaysState.selectors.selectedBggPlays,
        ImportPlaysState.selectors.boardGameInfo,
        UserState.userState
    ])
    static selectedPlaysLogPlay(
        importedPlaysById: Record<string, IImportedPlay> | undefined,
        selectedBggPlays: string[] | undefined,
        boardGameInfo: Record<string, IBoardGameInfo> | undefined,
        user: IUser | null | undefined
    ): ILogPlay[] | undefined {
        if (!importedPlaysById || !selectedBggPlays) {
            return;
        }

        return selectedBggPlays.reduce((acc, playId) => {
            const play = importedPlaysById[playId];

            if (play) {
                const gameInfo = boardGameInfo?.[play.bggId];
                const userPlayer = play.players.find((p) => p.uid === user?.uid);

                acc.push({
                    gameId: play.bggId.toString(),
                    gameName: play.gameName,
                    categories: gameInfo?.categories || [],
                    mechanics: gameInfo?.mechanics || [],
                    yearPublished: gameInfo?.yearPublished || 0,
                    publisher: gameInfo?.publisher || [],
                    designer: gameInfo?.designer || '',
                    loggedDate: Timestamp.fromDate(new Date(play.date)),
                    gameImage: gameInfo?.image || '',
                    scoringType: userPlayer?.score ? IScoringType.POINTS : IScoringType.NO_POINTS,
                    uid: user?.uid || '',
                    players: play.players || [],
                    playerCount: play.players ? play.players.length : 0,
                    isDraft: false,
                    userOutcome: userPlayer?.outcome || IOutcome.LOSE,
                    userScore: userPlayer?.score || 0,
                    notes: play.notes ?? '',
                    variantComponents: [],
                    importedBGGId: play.bggPlayId
                });
            }

            return acc;
        }, [] as ILogPlay[]);
    }

    @Action(SetBggUsername)
    setBggUsername(ctx: StateContext<ImportPlaysStateModel>, { username }: SetBggUsername) {
        ctx.patchState({ bggUsername: username });
    }

    @Action(SetSelectedBggPlays)
    setSelectedBggPlays(ctx: StateContext<ImportPlaysStateModel>, { playIds }: SetSelectedBggPlays) {
        ctx.patchState({ selectedBggPlays: playIds });
    }

    @Action(ImportBggPlays)
    importBggPlays(ctx: StateContext<ImportPlaysStateModel>, { username, startDate, endDate }: ImportBggPlays) {
        ctx.patchState({ isSyncing: true });

        return this._importPlaysService.getImportedPlays(username, startDate, endDate).pipe(
            map((response) => {
                ctx.patchState({
                    importedPlays: response,
                    isSyncing: false,
                    error: null
                })
            })
            // catchError((error) => {
            //     ctx.dispatch(new SyncBggPlaysFailure(error.message || 'Failed to sync plays'));
            //     return of(null);
            // })
        );
    }

    @Action(ImportSelectedPlays)
    async importSelectedPlays(ctx: StateContext<ImportPlaysStateModel>, { plays }: ImportSelectedPlays) {
        try {
            await this._importPlaysService.importPlays(plays);
            ctx.dispatch(new ResetImportState());
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            ctx.dispatch(new SyncBggPlaysFailure(error.message || 'Failed to import plays'));
        }
    }

    @Action(GetAlreadyImportedBggIds)
    async getAlreadyImportedBggIds(ctx: StateContext<ImportPlaysStateModel>, { uid }: GetAlreadyImportedBggIds) {
        const plays = await this._importPlaysService.getAlreadyImportedPlays(uid);
        const alreadyImportedBggIds = plays
            .map(p => p.importedBGGId)
            .filter((id): id is number => id !== undefined && id > 0);

        return ctx.patchState({ alreadyImportedBggIds });
    }

    @Action(SyncBggPlaysFailure)
    syncBggPlaysFailure(ctx: StateContext<ImportPlaysStateModel>, { error }: SyncBggPlaysFailure) {
        ctx.patchState({
            isSyncing: false,
            error
        });
    }

    @Action(ResetImportState)
    resetImportState(ctx: StateContext<ImportPlaysStateModel>) {
        ctx.setState(importPlaysStateDefaults);
    }

    @Action(GetBoardGameInfo)
    async getBoardGameInfo(ctx: StateContext<ImportPlaysStateModel>, { ids }: GetBoardGameInfo) {
        const uniqueIds = Array.from(new Set(ids));
        const results: Record<string, IBoardGameInfo> = {};

        for (const id of uniqueIds) {
            const state = ctx.getState();
            if (!state.boardGameInfo?.[id]) {
                const boardGameDetails = await this._boardGameService.getBoardGameDetails(id);

                if (boardGameDetails && boardGameDetails.length > 0) {
                    const detail = boardGameDetails[0];

                    results[id] = {
                        image: detail.gameImage || '',
                        categories: detail.categories || [],
                        mechanics: detail.mechanics || [],
                        yearPublished: detail.yearPublished || 0,
                        publisher: detail.publisher || [],
                        designer: detail.designer || '',
                    };
                }
            }
        }

        if (Object.keys(results).length > 0) {
            ctx.setState(
                patch<ImportPlaysStateModel>({
                    boardGameInfo: patch(results)
                })
            );
        }
    }
}
