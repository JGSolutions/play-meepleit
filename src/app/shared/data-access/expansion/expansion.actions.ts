export class FetchExpansionsForGame {
    static readonly type = '[Expansion] FetchExpansionsForGame';
    constructor(public gameId: string) { }
}
