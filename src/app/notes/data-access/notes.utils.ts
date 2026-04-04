import { NotesStateModel } from "./notes.types";

export const notesStateDefaults: NotesStateModel = {
    id: null,
    type: null,
    content: '',
    saving: false,
};
