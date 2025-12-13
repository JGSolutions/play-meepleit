import { Action, Selector, SelectorOptions, State, StateContext, Store } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { LogPlayStateModel } from './log-play.types';
import { FetchExpansionsForGame, FetchGameFeatureDetailsFromFirestore, FetchFeatureGameDetails, SearchGame } from './log-play.actions';
import { BoardGameService } from '../../../shared/services/board-game.service';
import { of, switchMap, tap } from 'rxjs';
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
    static featureGameDetails(state: LogPlayStateModel): IGameFeatureDetails | undefined {
        return state?.featureGameDetails;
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
                ctx.patchState({
                    featureGameDetails: res,
                });

                // Save to Firestore for caching (fire-and-forget)
                this._boardGameService.saveFeatureGameDetailsToFirestore(id, res)
                    .subscribe({
                        error: (err) => console.error('Failed to cache to Firestore:', err)
                    });
            })
        );
    }

    @Action(FetchGameFeatureDetailsFromFirestore)
    fetchGameFeatureDetailsFromFirestore(ctx: StateContext<LogPlayStateModel>, { id }: FetchGameFeatureDetailsFromFirestore) {
        return this._boardGameService.getFeatureGameDetailsFromFirestore(id).pipe(
            switchMap((res) => {
                if (res === null) {
                    return this._store.dispatch(new FetchFeatureGameDetails(id));
                }

                ctx.patchState({
                    featureGameDetails: res,
                });

                return of(null);
            })
        );
    }
}
