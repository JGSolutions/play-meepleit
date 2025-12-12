import { Action, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { LogPlayStateModel } from './log-play.types';
import { SearchGame } from './log-play.actions';
import { BoardGameService } from '../../../shared/services/board-game.service';

@SelectorOptions({ injectContainerState: false })
@State<LogPlayStateModel>({
    name: 'logPlay',
    defaults: {
        searchedGameResults: undefined
    },
})
@Injectable()
export class LogPlayState {
    private _boardGameService = inject(BoardGameService);

    @Selector()
    static searchedGameResults(state: LogPlayStateModel) {
        return state.searchedGameResults;
    }

    @Action(SearchGame)
    async searchGame(ctx: StateContext<LogPlayStateModel>, { query }: SearchGame) {
        const res = await this._boardGameService.fullTextSearch(query as string);

        return ctx.patchState({
            searchedGameResults: res,
        });
    }
}
