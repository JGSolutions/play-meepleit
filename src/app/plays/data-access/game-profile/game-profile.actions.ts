export class FetchPlaysForGame {
    static readonly type = '[GameProfile] FetchPlaysForGame';
    constructor(public authUserId: string, public gameId: string) { }
}
