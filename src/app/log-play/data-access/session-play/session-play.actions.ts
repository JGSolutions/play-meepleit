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
    static readonly type = '[SessionPlay] SearchGame';
    constructor(public query: string | null, public type = 'boardgame') {}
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

export class RemoveSessionPlay {
    static readonly type = '[SessionPlay] RemoveSessionPlay';
    constructor(public id: string) {}
}

export class SetVariantComponents {
    static readonly type = '[SessionPlay] SetVariantComponents';
    constructor(public id: string, public value: string | string[]) { }
}

export class RemoveVariantComponent {
    static readonly type = '[SessionPlay] RemoveVariantComponent';
    constructor(public sessionPlayId: string, public value: string) { }
}
