import { Action, State, StateContext, createPropertySelectors } from '@ngxs/store';
import { inject, Injectable } from '@angular/core';
import { NotesStateModel } from './notes.types';
import { FetchNotes, SaveNote, UpdateNoteContent } from './notes.actions';
import { SetSessionPlayByProperty } from '../../log-play/data-access/session-play/session-play.actions';
import { notesStateDefaults } from './notes.utils';
import { StateSliceName } from '../../shared/data-access/user/store.models';
import { SessionPlaysService } from '../../shared/services/session-plays.service';

@State<NotesStateModel>({
    name: StateSliceName.NOTES,
    defaults: notesStateDefaults
})
@Injectable()
export class NotesState {
    private _sessionPlayService = inject(SessionPlaysService);

    public static selectors = createPropertySelectors<NotesStateModel>(NotesState);

    @Action(UpdateNoteContent)
    updateNoteContent(ctx: StateContext<NotesStateModel>, { content }: UpdateNoteContent) {
        return ctx.patchState({ content });
    }

    @Action(SaveNote)
    async saveNote(ctx: StateContext<NotesStateModel>) {
        const state = ctx.getState();
        ctx.patchState({ saving: true });

        try {
            return ctx.dispatch(new SetSessionPlayByProperty(state.id as string, state.content, 'notes'));
        } finally {
            ctx.patchState({ saving: false });
        }
    }

    @Action(FetchNotes)
    async fetchPlay(ctx: StateContext<NotesStateModel>, { id }: FetchNotes) {
        const play = await this._sessionPlayService.getSessionPlayForId(id);

        return ctx.patchState({
            id,
            content: play?.notes,
        });
    }
}
