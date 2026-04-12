import { inject, Injectable } from '@angular/core';
import { Action, createPropertySelectors, State, StateContext } from '@ngxs/store';
import { ImportPlaysStateModel, importPlaysStateDefaults } from './import-plays.types';
import {
    SyncBggPlaysSuccess,
    SyncBggPlaysFailure,
    SetBggUsername,
    ResetImportState,
    ImportBggPlays
} from './import-plays.actions';
import { ImportPlaysService } from './import-plays.service';
import { map } from 'rxjs/operators';
@State<ImportPlaysStateModel>({
    name: 'importPlays',
    defaults: importPlaysStateDefaults
})
@Injectable()
export class ImportPlaysState {
    private _importPlaysService = inject(ImportPlaysService);

    public static selectors = createPropertySelectors<ImportPlaysStateModel>(ImportPlaysState);

    @Action(SetBggUsername)
    setBggUsername(ctx: StateContext<ImportPlaysStateModel>, { username }: SetBggUsername) {
        ctx.patchState({ bggUsername: username });
    }

    @Action(ImportBggPlays)
    importBggPlays(ctx: StateContext<ImportPlaysStateModel>, { username, startDate, endDate }: ImportBggPlays) {
        ctx.patchState({ isSyncing: true, error: null });

        return this._importPlaysService.getImportedPlays(username, startDate, endDate).pipe(
            map((response) => {
                console.log('plays', response);
                return [];
            })
            // catchError((error) => {
            //     ctx.dispatch(new SyncBggPlaysFailure(error.message || 'Failed to sync plays'));
            //     return of(null);
            // })
        );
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
