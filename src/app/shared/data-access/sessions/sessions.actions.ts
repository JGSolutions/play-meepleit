export class FetchSessionsForGame {
    static readonly type = '[Sessions] FetchSessionsForGame';
    constructor(
        public authUserId: string,
        public gameId: string,
    ) { }
}
