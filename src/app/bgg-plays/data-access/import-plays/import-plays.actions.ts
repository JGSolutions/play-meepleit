import { ILogPlay } from "../../../shared/types/plays.types";

export class ImportBggPlays {
    static readonly type = '[ImportPlays] ImportBggPlays';
    constructor(public username: string, public startDate: string, public endDate: string) {}
}
export class SyncBggPlaysFailure {
    static readonly type = '[ImportPlays] Sync BGG Plays Failure';
    constructor(public error: string) {}
}

export class SetBggUsername {
    static readonly type = '[ImportPlays] Set BGG Username';
    constructor(public username: string) {}
}

export class SetSelectedBggPlays {
    static readonly type = '[ImportPlays] Set Selected BGG Plays';
    constructor(public playIds: string[]) {}
}

export class ResetImportState {
    static readonly type = '[ImportPlays] Reset Import State';
}

export class GetBoardGameInfo {
    static readonly type = '[ImportPlays] Get Board Game Info';
    constructor(public ids: string[]) {}
}

export class ImportSelectedPlays {
    static readonly type = '[ImportPlays] Import Selected Plays';
    constructor(public plays: ILogPlay[]) {}
}

export class GetAlreadyImportedBggIds {
    static readonly type = '[ImportPlays] Get Already Imported Bgg Ids';
    constructor(public uid: string) {}
}
