import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { ExpansionStateModel, IExpansion } from './expansion.types';
import { expansionStateDefaults } from './expansion.utils';
import { tap } from 'rxjs';
import { BoardGameService } from '../../services/board-game.service';
import { patch } from '@ngxs/store/operators';
import { FetchExpansionById, FetchExpansionsForGame, FetchExpansionsByIds } from './expansion.actions';
import { keyBy as _keyBy } from 'lodash';

@SelectorOptions({ injectContainerState: false })
@State<ExpansionStateModel>({
    name: expansionStateDefaults.sliceName,
    defaults: expansionStateDefaults.defaults,
})
@Injectable()
export class ExpansionState {
    private readonly _boardGameService = inject(BoardGameService);

    public static selectors = createPropertySelectors<ExpansionStateModel>(ExpansionState);

    @Selector([ExpansionState.selectors.expansionsByGameId])
    static expansionsById(expansionsByGameId: Record<string, IExpansion[]>): (gameId: string) => Record<string, IExpansion> {
        return (gameId: string) => {
            const expansions = expansionsByGameId[gameId] || [];
            return _keyBy(expansions, (e: IExpansion) => e.id);
        }
    }

    @Action(FetchExpansionsForGame)
    fetchExpansionsForGame(ctx: StateContext<ExpansionStateModel>, { gameId }: FetchExpansionsForGame) {
        if (ctx.getState().expansionsByGameId?.[gameId]) {
            return;
        }

        return this._boardGameService.getExpansionsForGame(gameId).pipe(
            tap((res) => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const filtered = res.results.filter((expansion: any) => {
                    const name = expansion.name?.toLowerCase() || '';
                    return !name.includes('promo') && !name.includes('cards') && !name.includes('pack');
                });

                const expansions = filtered.map((expansion) => {
                    return {
                        id: expansion.id,
                        name: expansion.name,
                        image: expansion.image,
                        yearPublished: expansion.yearPublished,
                    };
                });

                return ctx.setState(
                    patch<ExpansionStateModel>({
                        expansionsByGameId: patch({
                            [gameId]: expansions,
                        }),
                    })
                );
            }),
        );
    }

    @Action(FetchExpansionById)
    async fetchExpansionById(ctx: StateContext<ExpansionStateModel>, { gameId }: FetchExpansionById) {
        if (ctx.getState().expansionsByGameId?.[gameId]) {
            return;
        }

        const data = await this._boardGameService.getBoardGameDetails(gameId);

        const expansions = data.map((expansion) => {
            return {
                id: expansion.gameId,
                name: expansion.gameName,
                image: expansion.gameImage,
                yearPublished: expansion.yearPublished,
            };
        });
        return ctx.setState(
            patch<ExpansionStateModel>({
                expansionsByGameId: patch({
                    [gameId]: expansions,
                }),
            })
        );
    }

    @Action(FetchExpansionsByIds)
    async fetchExpansionsByIds(ctx: StateContext<ExpansionStateModel>, { gameIds }: FetchExpansionsByIds) {
        const state = ctx.getState();
        const idsToFetch = gameIds.filter(id => !state.expansionsByGameId?.[id]);

        if (idsToFetch.length === 0) {
            return;
        }

        const data = await this._boardGameService.getBoardGamesByIds(idsToFetch);

        const patches: Record<string, IExpansion[]> = {};
        data.forEach((expansion) => {
            patches[expansion.gameId] = [{
                id: expansion.gameId,
                name: expansion.gameName,
                image: expansion.gameImage,
                yearPublished: expansion.yearPublished,
            }];
        });

        return ctx.setState(
            patch<ExpansionStateModel>({
                expansionsByGameId: patch(patches),
            })
        );
    }
}
