export class FetchExpansionsForGame {
    static readonly type = '[Expansion] FetchExpansionsForGame';
    constructor(public gameId: string) { }
}

export class FetchExpansionByIds {
    static readonly type = '[Expansion] FetchExpansionByIds';
    constructor(public gameIds: string[]) { }
}
