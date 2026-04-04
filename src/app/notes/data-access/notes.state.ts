import { Action, State, StateContext, createPropertySelectors } from '@ngxs/store';
import { Injectable } from '@angular/core';
import { NotesStateModel, notesStateDefaults } from './notes.types';
import { InitNotes, SaveNote, UpdateNoteContent } from './notes.actions';
import { SetSessionPlayByProperty } from '../../log-play/data-access/session-play/session-play.actions';

@State<NotesStateModel>({
    name: 'notes',
    defaults: notesStateDefaults
})
@Injectable()
export class NotesState {
    public static selectors = createPropertySelectors<NotesStateModel>(NotesState);

    @Action(InitNotes)
    initNotes(ctx: StateContext<NotesStateModel>, { payload }: InitNotes) {
        return ctx.patchState({
            id: payload.id,
            type: payload.type,
            content: payload.initialValue,
            returnUrl: payload.returnUrl,
            previousReturnUrl: payload.previousReturnUrl
        });
    }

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
