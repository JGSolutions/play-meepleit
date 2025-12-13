import { Action, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { LogPlayStateModel } from './log-play.types';
import { FetchExpansionsForGame, FetchExsitingGameFeatureDetailsFromFirestore, FetchFeatureGameDetails, SearchGame } from './log-play.actions';
import { BoardGameService } from '../../../shared/services/board-game.service';
import { tap } from 'rxjs';
import { IGameFeatureDetails } from '../../../shared/types/board-game.types';

@SelectorOptions({ injectContainerState: false })
@State<LogPlayStateModel>({
    name: 'logPlay',
    defaults: {
        searchedGameResults: undefined,
        expansionsApi: undefined,
        featureGameDetails: undefined,
    },
})
@Injectable()
export class LogPlayState {
    private _boardGameService = inject(BoardGameService);

    @Selector()
    static searchedGameResults(state: LogPlayStateModel) {
        return state.searchedGameResults;
    }

    @Selector()
    static expansionsApi(state: LogPlayStateModel) {
        return state.expansionsApi;
    }

    @Selector()
    static featureGameDetails(state: LogPlayStateModel): IGameFeatureDetails | undefined {
        return state?.featureGameDetails;
    }

    @Action(SearchGame)
    async searchGame(ctx: StateContext<LogPlayStateModel>, { query }: SearchGame) {
        const res = await this._boardGameService.fullTextSearch(query as string);

        return ctx.patchState({
            searchedGameResults: res,
        });
    }

    @Action(FetchExpansionsForGame)
    fetchExpansionsForGame(ctx: StateContext<LogPlayStateModel>, { id }: FetchExpansionsForGame) {
        return this._boardGameService.getExpansionsForGame(id).pipe(
            tap((res) => {
                return ctx.patchState({
                    expansionsApi: res.results,
                });
            })
        );
    }

    @Action(FetchFeatureGameDetails)
    fetchFeatureGameDetails(ctx: StateContext<LogPlayStateModel>, { id }: FetchFeatureGameDetails) {
        return this._boardGameService.getFeatureGameDetails(id).pipe(
            tap((res) => {
                return ctx.patchState({
                    featureGameDetails: res,
                });
            })
        );
    }

    @Action(FetchExsitingGameFeatureDetailsFromFirestore)
    fetchExsitingGameFeatureDetailsFromFirestore(ctx: StateContext<LogPlayStateModel>, { id }: FetchExsitingGameFeatureDetailsFromFirestore) {
        return this._boardGameService.getFeatureGameDetailsFromFirestore(id).pipe(
            tap((res) => {
                console.log(res);
                // return ctx.patchState({
                //     featureGameDetails: res,
                // });
            })
        );
    }
}
