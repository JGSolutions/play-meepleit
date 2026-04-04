import { Action, State, StateContext, createPropertySelectors } from '@ngxs/store';
import { Injectable } from '@angular/core';
import { NotesStateModel } from './notes.types';
import { SaveNote, UpdateNoteContent } from './notes.actions';
import { SetSessionPlayByProperty } from '../../log-play/data-access/session-play/session-play.actions';
import { notesStateDefaults } from './notes.utils';
import { StateSliceName } from '../../shared/data-access/user/store.models';

@State<NotesStateModel>({
    name: StateSliceName.NOTES,
    defaults: notesStateDefaults
})
@Injectable()
export class NotesState {
    public static selectors = createPropertySelectors<NotesStateModel>(NotesState);

    @Action(UpdateNoteContent)
    updateNoteContent(ctx: StateContext<NotesStateModel>, { content }: UpdateNoteContent) {
        return ctx.patchState({ content });
    }

    @Action(SaveNote)
    async saveNote(ctx: StateContext<NotesStateModel>) {
        const state = ctx.getState();
        if (!state.id || !state.type) return;

        ctx.patchState({ saving: true });

        try {
            if (state.type === 'play') {
                return ctx.dispatch(new SetSessionPlayByProperty(state.id, state.content, 'notes'));
            }
        } finally {
            ctx.patchState({ saving: false });
        }
        return;
    }
}
