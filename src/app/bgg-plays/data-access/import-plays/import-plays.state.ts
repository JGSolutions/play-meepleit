import { Injectable } from '@angular/core';
import { Action, createPropertySelectors, State, StateContext } from '@ngxs/store';
import { ImportPlaysStateModel, importPlaysStateDefaults } from './import-plays.types';
import {
    SyncBggPlays,
    SyncBggPlaysSuccess,
    SyncBggPlaysFailure,
    SetBggUsername,
    ResetImportState
} from './import-plays.actions';

@State<ImportPlaysStateModel>({
    name: 'importPlays',
    defaults: importPlaysStateDefaults
})
@Injectable()
export class ImportPlaysState {
    public static selectors = createPropertySelectors<ImportPlaysStateModel>(ImportPlaysState);

    @Action(SetBggUsername)
    setBggUsername(ctx: StateContext<ImportPlaysStateModel>, { username }: SetBggUsername) {
        ctx.patchState({ bggUsername: username });
    }

    @Action(SyncBggPlays)
    async syncBggPlays(ctx: StateContext<ImportPlaysStateModel>, { username }: SyncBggPlays) {
        ctx.patchState({ isSyncing: true, error: null });

        try {
            // TODO: Implement actual BGG API call here or through a service
            // For now, we'll just simulate a successful empty sync
            console.log('Syncing BGG plays for:', username);

            // Simulating delay
            await new Promise(resolve => setTimeout(resolve, 1000));

            ctx.dispatch(new SyncBggPlaysSuccess([]));
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            ctx.dispatch(new SyncBggPlaysFailure(error.message || 'Failed to sync plays'));
        }
    }

    @Action(SyncBggPlaysSuccess)
    syncBggPlaysSuccess(ctx: StateContext<ImportPlaysStateModel>, { plays }: SyncBggPlaysSuccess) {
        ctx.patchState({
            isSyncing: false,
            importedPlays: plays,
            error: null
        });
    }

    @Action(SyncBggPlaysFailure)
    syncBggPlaysFailure(ctx: StateContext<ImportPlaysStateModel>, { error }: SyncBggPlaysFailure) {
        ctx.patchState({
            isSyncing: false,
            error
        });
    }

    @Action(ResetImportState)
    resetImportState(ctx: StateContext<ImportPlaysStateModel>) {
        ctx.setState(importPlaysStateDefaults);
    }
}
