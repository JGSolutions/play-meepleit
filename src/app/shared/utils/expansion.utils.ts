import { effect, inject, Signal } from '@angular/core';
import { Store } from '@ngxs/store';
import { FetchExpansionByIds } from '../data-access/expansion/expansion.actions';

/**
 * Registers an effect that dispatches FetchExpansionByIds whenever the provided expansion IDs change.
 * Must be called within an injection context (e.g., inside a component's constructor, or as a field initializer).
 *
 * @param expansionIdsSignal A Signal emitting an array of expansion IDs or undefined.
 */
export function registerFetchExpansionsEffect(expansionIdsSignal: Signal<string[] | undefined>) {
    const store = inject(Store);

    return effect(() => {
        const selectedExpansionIds = expansionIdsSignal();

        if (selectedExpansionIds && selectedExpansionIds.length > 0) {
            store.dispatch(new FetchExpansionByIds(selectedExpansionIds));
        }
    });
}
