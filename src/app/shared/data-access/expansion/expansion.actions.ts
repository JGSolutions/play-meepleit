export class FetchExpansionsForGame {
    static readonly type = '[Expansion] FetchExpansionsForGame';
    constructor(public gameId: string) { }
}

export class FetchExpansionById {
    static readonly type = '[Expansion] FetchExpansionById';
    constructor(public gameId: string) { }
}

export class FetchExpansionsByIds {
    static readonly type = '[Expansion] FetchExpansionsByIds';
    constructor(public gameIds: string[]) { }
}
