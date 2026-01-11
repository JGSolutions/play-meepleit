export class FetchPlays {
    static readonly type = '[ListPlays] FetchPlays';
    constructor(public authUserId: string) { }
}
