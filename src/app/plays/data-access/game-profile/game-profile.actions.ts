export class FetchPlaysForGame {
    static readonly type = '[GameProfile] FetchPlaysForGame';
    constructor(public authUserId: string, public gameId: string) { }
}

export class FetchAIFeedback {
    static readonly type = '[GameProfile] FetchAIFeedback';
    constructor(public authUserId: string, public gameId: string) { }
}

export class ResetGameProfileState {
    static readonly type = '[GameProfile] ResetGameProfileState';
}
