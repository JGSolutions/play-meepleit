import { createPropertySelectors, SelectorOptions, State } from '@ngxs/store';
import { Injectable } from '@angular/core';
import { ExpansionStateModel } from './expansion.types';
import { expansionStateDefaults } from './expansion.utils';

@SelectorOptions({ injectContainerState: false })
@State<ExpansionStateModel>({
    name: expansionStateDefaults.sliceName,
    defaults: expansionStateDefaults.defaults,
})
@Injectable()
export class ExpansionState {

    public static selectors = createPropertySelectors<ExpansionStateModel>(ExpansionState);

    // @Action(FetchVariants)
    // fetchVariants(
    //     { setState, getState }: StateContext<VariantStateModel>,
    //     { gameId }: FetchVariants,
    // ) {
    //     if (getState().variants?.[gameId]) {
    //         return;
    //     }

    //     return this._variantService.getVariants(gameId).pipe(
    //         switchMap((res) => {
    //             if (res === null) {
    //                 return this._store.dispatch(new FetchVariantsFromAI(gameId));
    //             }

    //             setState(
    //                 patch<VariantStateModel>({
    //                     variants: patch({
    //                         [gameId]: res,
    //                     }),
    //                 }),
    //             );

    //             return of(null);
    //         }),
    //     );
    // }
}
