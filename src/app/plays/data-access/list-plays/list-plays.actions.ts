export class FetchPlays {
    static readonly type = '[ListPlays] FetchPlays';
    constructor(public authUserId: string) { }
}

export class FetchSessionPlayDraft {
    static readonly type = '[ListPlays] FetchSessionPlayDraft';
    constructor(
        public uid: string
    ) {}
}
