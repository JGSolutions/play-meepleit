import { Action, createPropertySelectors, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { BoardGameService } from '../../services/board-game.service';
import { patch } from '@ngxs/store/operators';
import { BoardGameStateModel } from './board-game.types';
import { boardGameStateDefaults } from './board-game.utils';
import { FetchBoardGame } from './board-game.actions';

@SelectorOptions({ injectContainerState: false })
@State<BoardGameStateModel>({
    name: boardGameStateDefaults.sliceName,
    defaults: boardGameStateDefaults.defaults,
})
@Injectable()
export class BoardGameState {
    private readonly _boardGameService = inject(BoardGameService);

    public static selectors = createPropertySelectors<BoardGameStateModel>(BoardGameState);

    @Action(FetchBoardGame)
    async fetchBoardGame(ctx: StateContext<BoardGameStateModel>, { gameId }: FetchBoardGame) {
        if (ctx.getState().boardGameById?.[gameId]) {
            return;
        }

        const boardGame = await this._boardGameService.getBoardGameDetails(gameId);

        if (boardGame.length > 0) {
            return ctx.setState(
                patch<BoardGameStateModel>({
                    boardGameById: patch({
                        [gameId]: boardGame[0],
                    }),
                })
            );
        }
    }
}
