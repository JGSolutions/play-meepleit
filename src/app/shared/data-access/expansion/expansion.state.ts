import { Action, createPropertySelectors, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { ExpansionStateModel } from './expansion.types';
import { expansionStateDefaults } from './expansion.utils';
import { tap } from 'rxjs';
import { BoardGameService } from '../../services/board-game.service';
import { patch } from '@ngxs/store/operators';
import { FetchExpansionsForGame } from './expansion.actions';

@SelectorOptions({ injectContainerState: false })
@State<ExpansionStateModel>({
    name: expansionStateDefaults.sliceName,
    defaults: expansionStateDefaults.defaults,
})
@Injectable()
export class ExpansionState {
    private readonly _boardGameService = inject(BoardGameService);

    public static selectors = createPropertySelectors<ExpansionStateModel>(ExpansionState);

    @Action(FetchExpansionsForGame)
    fetchExpansionsForGame(ctx: StateContext<ExpansionStateModel>, { gameId }: FetchExpansionsForGame) {
        return this._boardGameService.getExpansionsForGame(gameId).pipe(
            tap((res) => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const filtered = res.results.filter((expansion: any) => {
                    const name = expansion.name?.toLowerCase() || '';
                    return !name.includes('promo') && !name.includes('cards') && !name.includes('pack');
                });

                return ctx.setState(
                    patch<ExpansionStateModel>({
                        expansionsByGameId: patch({
                            [gameId]: filtered,
                        }),
                    })
                );
                // return ctx.setState(
                //     patch<ExpansionStateModel>({
                //         expansionsByGameId: patch(_keyBy(filtered, e => e.id))
                //     })
                // );
            }),
        );
    }
}
