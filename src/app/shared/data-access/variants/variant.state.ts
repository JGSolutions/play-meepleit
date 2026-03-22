import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext, Store } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { EVariantSource, EVariantType, IVariant, VariantStateModel } from './variant.types';
import { variantStateDefaults } from './variant.utils';
import { VariantService } from '../../services/variant.service';
import { BoardGameService } from '../../services/board-game.service';
import { EMPTY, switchMap, tap } from 'rxjs';
import { patch } from '@ngxs/store/operators';
import { AddVariant, EditVariant, FetchExpansionsForGameFromBgg, FetchVariantsForGame } from './variant.actions';
import _keyBy from 'lodash/keyBy';
@SelectorOptions({ injectContainerState: false })
@State<VariantStateModel>({
    name: variantStateDefaults.sliceName,
    defaults: variantStateDefaults.defaults,
})
@Injectable()
export class VariantState {
    private _variantService = inject(VariantService);
    private _boardGameService = inject(BoardGameService);
    private _store = inject(Store);

    public static selectors = createPropertySelectors<VariantStateModel>(VariantState);

    @Selector([VariantState.selectors.variantsByGameId])
    static getVariantsForGame(
        variants: Record<string, IVariant[]> | undefined
    ): (gameId: string, type?: EVariantType, source?: EVariantSource) => IVariant[] | undefined {
        return (gameId: string, type?: EVariantType, source?: EVariantSource) => {
            const list = variants?.[gameId];
            if (!list) return undefined;
            if (type === undefined && source === undefined) return list;
            return list.filter(
                (v) =>
                    (type === undefined || v.type === type) &&
                    (source === undefined || v.source === source)
            );
        };
    }

    @Selector([VariantState.selectors.variantsByGameId])
    static getVariantsById(
        variantsByGameId: Record<string, IVariant[]> | undefined
    ): (gameId: string, type?: EVariantType, source?: EVariantSource) => Record<string, IVariant> | undefined {
        return (gameId: string, type?: EVariantType, source?: EVariantSource) => {
            const list = variantsByGameId?.[gameId];

            if (!list) return undefined;

            const filter = (type === undefined && source === undefined)
                ? list
                : list.filter(
                    (v) =>
                        (type === undefined || v.type === type) &&
                        (source === undefined || v.source === source)
                );

            return _keyBy(filter, (f) => f.docId) as Record<string, IVariant>;
        };
    }

    @Action(FetchExpansionsForGameFromBgg)
    fetchExpansionsForGame(
        _ctx: StateContext<VariantStateModel>,
        { gameId }: FetchExpansionsForGameFromBgg
    ) {
        return this._boardGameService.getExpansionsForGame(gameId).pipe(
            switchMap(({ results }) =>
                this._store.dispatch(
                    results.map(
                        (expansion) =>
                            new AddVariant(gameId, expansion.name, EVariantType.MODULE, EVariantSource.EXPANSION)
                    )
                )
            )
        );
    }

    // New actions
    @Action(FetchVariantsForGame)
    fetchVariantsForGame(
        { setState, getState }: StateContext<VariantStateModel>,
        { gameIds }: FetchVariantsForGame,
    ) {
        const cached = getState().variantsByGameId ?? {};
        const uncached = gameIds.filter((id) => !cached[id]);

        if (!uncached.length) {
            return EMPTY;
        }

        return this._variantService.getVariantsForGame(uncached).pipe(
            tap((results) => {
                const patches: Record<string, IVariant[]> = {};
                uncached.forEach((id, i) => {
                    patches[id] = results[i] || [];
                });
                setState(
                    patch<VariantStateModel>({
                        variantsByGameId: patch(patches),
                    }),
                );
            }),
        );
    }

    @Action(AddVariant)
    addVariant({ getState, setState }: StateContext<VariantStateModel>, { gameId, name, type, source }: AddVariant) {
        return this._variantService.addVariant(gameId, name, type, source).pipe(
            tap((docRef) => {
                const newVariant: IVariant = {
                    name,
                    type,
                    source,
                    docId: docRef.id,
                    baseGameId: gameId
                };
                const current = getState().variantsByGameId?.[gameId] ?? [];
                setState(
                    patch<VariantStateModel>({
                        variantsByGameId: patch({
                            [gameId]: [...current, newVariant]
                        })
                    })
                );
            })
        );
    }

    @Action(EditVariant)
    editVariant({ getState, setState }: StateContext<VariantStateModel>, { gameId, variantId, name }: EditVariant) {
        return this._variantService.editVariant(gameId, variantId, name).pipe(
            tap(() => {
                const current = getState().variantsByGameId?.[gameId] ?? [];
                setState(
                    patch<VariantStateModel>({
                        variantsByGameId: patch({
                            [gameId]: current.map(v => v.docId === variantId ? { ...v, name } : v)
                        })
                    })
                );
            })
        );
    }
}
