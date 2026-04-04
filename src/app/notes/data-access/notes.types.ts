export interface NotesStateModel {
    id: string | null;
    type: 'play' | 'game' | 'player' | null;
    content: string;
    returnUrl: string;
    previousReturnUrl?: string;
    saving: boolean;
}

export const notesStateDefaults: NotesStateModel = {
    id: null,
    type: null,
    content: '',
    returnUrl: '',
    previousReturnUrl: '',
    saving: false,
};
