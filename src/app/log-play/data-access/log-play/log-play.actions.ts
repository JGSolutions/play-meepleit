export class LogPlay {
    static readonly type = '[LogPlay] LogPlay';
}

export class SearchGame {
    static readonly type = '[LogPlay] SearchGame';
    constructor(public query: string | null) {}
}
export class FetchExpansionsForGame {
    static readonly type = '[LogPlay] FetchExpansionsForGame';
    constructor(public id: string) {}
}

export class FetchFeatureGameDetails {
    static readonly type = '[LogPlay] FetchFeatureGameDetails';
    constructor(public id: string) {}
}

export class FetchExsitingGameFeatureDetailsFromFirestore {
    static readonly type = '[LogPlay] FetchExsitingGameFeatureDetailsFromFirestore';
    constructor(public id: string) {}
}
