export interface NotesStateModel {
    id: string | null;
    type: 'play' | 'game' | 'player' | null;
    content: string;
    saving: boolean;
}

export const notesStateDefaults: NotesStateModel = {
    id: null,
    type: null,
    content: '',
    saving: false,
};
