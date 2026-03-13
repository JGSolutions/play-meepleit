export class FetchBoardGame {
    static readonly type = '[BoardGame] FetchBoardGame';
    constructor(public gameId: string) { }
}
