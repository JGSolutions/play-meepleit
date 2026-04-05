export class UpdateNoteContent {
    static readonly type = '[Notes] Update Content';
    constructor(public content: string) {}
}

export class FetchNotes {
    static readonly type = '[Notes] FetchNotes';
    constructor(public id: string) {}
}

export class SaveNote {
    static readonly type = '[Notes] Save';
}

export class ClearNotes {
    static readonly type = '[Notes] Clear';
}
