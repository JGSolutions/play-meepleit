export class LogPlay {
    static readonly type = '[LogPlay] LogPlay';
}

export class SearchGame {
    static readonly type = '[LogPlay] SearchGame';
    constructor(public query: string | null) {}
}
