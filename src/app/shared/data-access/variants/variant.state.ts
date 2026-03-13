import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { EVariantSource, EVariantType, IVariant, VariantStateModel } from './variant.types';
import { variantStateDefaults } from './variant.utils';
import { VariantService } from '../../services/variant.service';
import { tap } from 'rxjs';
import { patch } from '@ngxs/store/operators';
import { AddVariant, EditVariant, FetchVariantsForGame } from './variant.actions';
import { IGameFeatureDetails } from '../../types/board-game.types';

@SelectorOptions({ injectContainerState: false })
@State<VariantStateModel>({
    name: variantStateDefaults.sliceName,
    defaults: variantStateDefaults.defaults,
})
@Injectable()
export class VariantState {
    private _variantService = inject(VariantService);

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

    @Selector([VariantState.selectors.variants])
    static getFactions(variants: Record<string, IGameFeatureDetails> | undefined): (gameId: string) => string[] | undefined {
        return (gameId: string) => {
            if (!variants) {
                return undefined;
            }

            return variants[gameId].factions;
        }
    }

    @Selector([VariantState.selectors.variants])
    static getScenarios(variants: Record<string, IGameFeatureDetails> | undefined): (gameId: string) => string[] | undefined {
        return (gameId: string) => {
            if (!variants) {
                return undefined;
            }

            return variants[gameId].scenarios;
        }
    }

    // New actions
    @Action(FetchVariantsForGame)
    fetchVariantsForGame(
        { setState, getState }: StateContext<VariantStateModel>,
        { gameId }: FetchVariantsForGame,
    ) {
        if (getState().variantsByGameId?.[gameId]) {
            return;
        }

        return this._variantService.getVariantsForGame(gameId).pipe(
            tap((res) => {
                return setState(
                    patch<VariantStateModel>({
                        variantsByGameId: patch({
                            [gameId]: res || [],
                        }),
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
