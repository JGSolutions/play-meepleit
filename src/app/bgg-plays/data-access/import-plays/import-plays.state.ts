import { inject, Injectable } from '@angular/core';
import { Action, createPropertySelectors, Selector, State, StateContext } from '@ngxs/store';
import { IBGGPlay, ImportPlaysStateModel, importPlaysStateDefaults } from './import-plays.types';
import {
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

    @Selector([ImportPlaysState.selectors.importedPlays])
    static importedPlays(importedPlays: IBGGPlay[] | undefined) {
        if (!importedPlays) {
            return;
        }

        return importedPlays.map((bgg: IBGGPlay) => {
            return {
                bggPlayId: bgg.id,
                date: bgg.date,
                gameName: bgg.item.name,
                bggId: bgg.item.objectid,
            }
        })
        // importedPlays.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }

    @Action(SetBggUsername)
    setBggUsername(ctx: StateContext<ImportPlaysStateModel>, { username }: SetBggUsername) {
        ctx.patchState({ bggUsername: username });
    }

    @Action(ImportBggPlays)
    importBggPlays(ctx: StateContext<ImportPlaysStateModel>, { username, startDate, endDate }: ImportBggPlays) {
        ctx.patchState({ isSyncing: true });

        return this._importPlaysService.getImportedPlays(username, startDate, endDate).pipe(
            map((response) => {
                ctx.patchState({
                    importedPlays: response,
                    isSyncing: false,
                    error: null
                })
            })
            // catchError((error) => {
            //     ctx.dispatch(new SyncBggPlaysFailure(error.message || 'Failed to sync plays'));
            //     return of(null);
            // })
        );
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
