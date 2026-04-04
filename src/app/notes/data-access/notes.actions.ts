export class InitNotes {
    static readonly type = '[Notes] Init';
    constructor(
        public payload: {
            id: string;
            type: 'play' | 'game' | 'player';
            initialValue: string;
            returnUrl: string;
            previousReturnUrl?: string;
        }
    ) {}
}

export class UpdateNoteContent {
    static readonly type = '[Notes] Update Content';
    constructor(public content: string) {}
}

export class SaveNote {
    static readonly type = '[Notes] Save';
}
