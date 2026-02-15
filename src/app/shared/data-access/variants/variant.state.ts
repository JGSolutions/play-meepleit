import { Action, createPropertySelectors, SelectorOptions, State, StateContext, Store } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';

import { VariantStateModel } from './variant.types';
import { variantStateDefaults } from './variant.utils';
import { VariantService } from '../../services/variant.service';
import { of, switchMap, tap } from 'rxjs';
import { patch } from '@ngxs/store/operators';
import { FetchVariants, FetchVariantsFromAI } from './variant.actions';

@SelectorOptions({ injectContainerState: false })
@State<VariantStateModel>({
    name: variantStateDefaults.sliceName,
    defaults: variantStateDefaults.defaults,
})
@Injectable()
export class VariantState {
    private _variantService = inject(VariantService);
    private _store = inject(Store);

    public static selectors = createPropertySelectors<VariantStateModel>(VariantState);

    // @Selector([VariantState.selectors.variants])
    // static getVariants(variants: ILogPlay[] | undefined): ILogPlay[] | undefined {
    //     if (!variants) {
    //         return undefined;
    //     }

    //     return _orderBy(plays, ['loggedDate'], ['desc']).slice(0, 5);
    // }

        @Action(FetchVariantsFromAI)
        fetchVariantsFromAI(
            { setState }: StateContext<VariantStateModel>,
            { gameId }: FetchVariantsFromAI,
        ) {
            return this._variantService.getVariantsFromAIForGame(gameId).pipe(
                tap((res) => {
                    setState(
                        patch<VariantStateModel>({
                            variants: patch({
                                [gameId]: res,
                            })
                        }),
                    );

                    this._variantService.saveVariants(gameId, res).subscribe();
                }),
            );
        }

    @Action(FetchVariants)
    fetchVariants(
        { setState, getState }: StateContext<VariantStateModel>,
        { gameId }: FetchVariants,
    ) {
        if (getState().variants?.[gameId]) {
            return;
        }

        return this._variantService.getVariants(gameId).pipe(
            switchMap((res) => {
                if (res === null) {
                    return this._store.dispatch(new FetchVariantsFromAI(gameId));
                }

                setState(
                    patch<VariantStateModel>({
                        variants: patch({
                            [gameId]: res,
                        }),
                    }),
                );

                return of(null);
            }),
        );
    }
}
