export class ImportBggPlays {
    static readonly type = '[ImportPlays] ImportBggPlays';
    constructor(public username: string, public startDate: string, public endDate: string) {}
}

export class SyncBggPlaysSuccess {
    static readonly type = '[ImportPlays] Sync BGG Plays Success';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    constructor(public plays: any[]) {}
}

export class SyncBggPlaysFailure {
    static readonly type = '[ImportPlays] Sync BGG Plays Failure';
    constructor(public error: string) {}
}

export class SetBggUsername {
    static readonly type = '[ImportPlays] Set BGG Username';
    constructor(public username: string) {}
}

export class ResetImportState {
    static readonly type = '[ImportPlays] Reset Import State';
}
