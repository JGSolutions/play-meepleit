import { inject, Injectable } from '@angular/core';
import { Action, createPropertySelectors, Selector, State, StateContext } from '@ngxs/store';
import { IBGGPlay, IBGGPlayer, IImportedPlay, ImportPlaysStateModel, importPlaysStateDefaults, IBoardGameInfo } from './import-plays.types';
import {
    SyncBggPlaysFailure,
    SetBggUsername,
    SetSelectedBggPlays,
    ResetImportState,
    ImportBggPlays,
    GetBoardGameInfo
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
        UserState.userState
    ])
    static importedPlaysFromBGG(
        importedPlays: IBGGPlay[] | undefined,
        bggUsername: string | null,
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

            return {
                bggPlayId: bgg.id,
                date: bgg.date,
                gameName: bgg.item.name,
                bggId: bgg.item.objectid,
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
        ImportPlaysState.selectors.selectedBggPlays
    ])
    static selectedPlaysLogPlay(
        importedPlaysById: Record<string, IImportedPlay> | undefined,
        selectedBggPlays: string[]
    ): ILogPlay[] | undefined {
        if (!importedPlaysById) {
            return;
        }

        return selectedBggPlays.map(playId => {
            const play = importedPlaysById[playId];
            return {
                gameId: play.bggId,
                gameName: play.gameName,
                categories: [],
                mechanics: [],
                yearPublished: 0,
                publisher: [],
                designer: '',
                loggedDate: Timestamp.now(),
                gameImage: '',
                scoringType: IScoringType.POINTS,
                uid: '',
                players: play.players,
                playerCount: play.players.length,
                isDraft: false,
                outcome: IOutcome.LOSE,
                notes: '',
                variantComponent: [],
                importedBGGId: play.bggPlayId
            }
        });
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
    async getBoardGameInfo(ctx: StateContext<ImportPlaysStateModel>, { id }: GetBoardGameInfo) {
        const boardGameDetails = await this._boardGameService.getBoardGameDetails(id);
        if (boardGameDetails && boardGameDetails.length > 0) {
            const detail = boardGameDetails[0];
            const info: IBoardGameInfo = {
                image: detail.gameImage || '',
                categories: detail.categories || [],
                mechanics: detail.mechanics || [],
                yearPublished: detail.yearPublished || 0,
                publisher: detail.publisher || [],
                designer: detail.designer[0] || '',
            };

            const currentBoardGameInfo = ctx.getState().boardGameInfo;
            const newBoardGameInfo = new Map(currentBoardGameInfo);
            newBoardGameInfo.set(id, info);

            ctx.patchState({
                boardGameInfo: newBoardGameInfo
            });
        }
    }
}
