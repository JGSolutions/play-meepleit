import { ISession } from './sessions.types';

export class FetchSessionsForGame {
    static readonly type = '[Sessions] FetchSessionsForGame';
    constructor(
        public authUserId: string,
        public gameId: string,
    ) { }
}

export class FetchSessionsForUser {
    static readonly type = '[Sessions] FetchSessionsForUser';
    constructor(public readonly authUserId: string) { }
}

export class UpdateSession {
    static readonly type = '[Sessions] UpdateSession';
    constructor(public readonly session: ISession) { }
}
