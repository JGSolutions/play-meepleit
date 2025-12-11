import { Action, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { AddPlayStateModel } from './add-play.types';
import { SearchGame } from './add-play.actions';
import { SearchBoardGamesService } from '../../../shared/services/search-board-game.service';

@SelectorOptions({ injectContainerState: false })
@State<AddPlayStateModel>({
    name: 'addPlay',
    defaults: {
        searchedGameResults: undefined
    },
})
@Injectable()
export class AddPlayState {
    private _searchBoardGameService = inject(SearchBoardGamesService);

    @Selector()
    static searchedGameResults(state: AddPlayStateModel) {
        return state.searchedGameResults;
    }

    @Action(SearchGame)
    async searchGame(ctx: StateContext<AddPlayStateModel>, { query }: SearchGame) {
        const res = await this._searchBoardGameService.fullTextSearch(query as string);

        return ctx.patchState({
            searchedGameResults: res,
        });
    }
}
