export class FetchPlay {
    static readonly type = '[SessionPlay] FetchPlay';
    constructor(public id: string) { }
}

export class SetSessionPlayByProperty {
    static readonly type = '[SessionPlay] SetSessionPlayByProperty';
    constructor(public id: string, public value: unknown, public property: string) { }
}
export class LogPlay {
    static readonly type = '[LogPlay] LogPlay';
}

export class SearchGame {
    static readonly type = '[LogPlay] SearchGame';
    constructor(public query: string | null) {}
}

export class StartDraftSessionPlay {
    static readonly type = '[SessionPlay] StartDraftSessionPlay';
    constructor(
        public gameId: string,
        public uid: string
    ) {}
}
export class FetchSessionPlayDraft {
    static readonly type = '[SessionPlay] FetchSessionPlayDraft';
    constructor(
        public uid: string
    ) {}
}

export class RemoveSelectedGame {
    static readonly type = '[LogPlay] RemoveSelectedGame';
}

export class RemoveSelectedExpansion {
    static readonly type = '[LogPlay] RemoveSelectedExpansion';
    constructor(
        public keyword: string
    ) {}
}
export class SetSelectedScenario {
    static readonly type = '[LogPlay] SetSelectedScenario';
    constructor(public name: string) {}
}

export class SetSelectedDate {
    static readonly type = '[LogPlay] SetSelectedDate';
    constructor(public date: Date) {}
}

export class SetNotes {
    static readonly type = '[LogPlay] SetNotes';
    constructor(public notes: string) {}
}
export class FetchedRecentPlayedGames {
    static readonly type = '[LogPlay] FetchedRecentPlayedGames';
    constructor(public uid: string, public limit?: number) {}
}

export class ResetLogPlayState {
    static readonly type = '[LogPlay] ResetLogPlayState';
}

export class ResetSearchResults {
    static readonly type = '[LogPlay] ResetSearchResults';
}

export class FetchPersonalBestScoreForGame {
    static readonly type = '[SessionPlay] FetchPersonalBestScoreForGame';
    constructor(public uid: string, public gameId: string) {}
}
