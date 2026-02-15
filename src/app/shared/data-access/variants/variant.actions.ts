export class FetchVariants {
    static readonly type = '[User] FetchVariants';
    constructor(public gameId: string) { }
}

export class FetchVariantsFromAI {
    static readonly type = '[User] FetchVariantsFromAI';
    constructor(public gameId: string) { }
}
