import { Action, createPropertySelectors, Selector, SelectorOptions, State, StateContext, Store } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';

import { VariantStateModel } from './variant.types';
import { variantStateDefaults } from './variant.utils';
import { VariantService } from '../../services/variant.service';
import { of, switchMap, tap } from 'rxjs';
import { patch } from '@ngxs/store/operators';
import { AddFaction, EditFaction, FetchVariants, FetchVariantsFromAI } from './variant.actions';
import { IGameFeatureDetails } from '../../types/board-game.types';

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

    @Action(AddFaction)
    addFaction({ getState, setState }: StateContext<VariantStateModel>, { gameId, factionName, property }: AddFaction) {
        const prop = property as keyof Pick<IGameFeatureDetails, 'factions' | 'scenarios'>;
        return this._variantService.addVariantForGame(gameId, factionName, prop).pipe(
            tap(() => {
                const state = getState();
                const currentFeatures = state.variants?.[gameId];

                if (currentFeatures) {
                    setState(
                        patch<VariantStateModel>({
                            variants: patch({
                                [gameId]: patch({
                                    [prop]: [...currentFeatures[prop], factionName]
                                })
                            })
                        })
                    );
                }
            })
        );
    }

    @Action(EditFaction)
    editFaction({ getState, setState }: StateContext<VariantStateModel>, { gameId, oldFactionName, newFactionName, property }: EditFaction) {
        const prop = property as keyof Pick<IGameFeatureDetails, 'factions' | 'scenarios'>;
        return this._variantService.editVariantForGame(gameId, oldFactionName, newFactionName, prop).pipe(
            tap(() => {
                const state = getState();
                const currentFeatures = state.variants?.[gameId];
                if (currentFeatures) {
                    const updatedFactions = currentFeatures[prop].filter(f => f !== oldFactionName);
                    if (!updatedFactions.includes(newFactionName)) {
                        updatedFactions.push(newFactionName);
                    }

                    setState(
                        patch<VariantStateModel>({
                            variants: patch({
                                [gameId]: patch({
                                    [prop]: updatedFactions
                                })
                            })
                        })
                    );
                }
            })
        );
    }
}
