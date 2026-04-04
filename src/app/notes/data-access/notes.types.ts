export interface NotesStateModel {
    id: string | null;
    type: 'play' | 'game' | 'player' | null;
    content: string;
    saving: boolean;
}
