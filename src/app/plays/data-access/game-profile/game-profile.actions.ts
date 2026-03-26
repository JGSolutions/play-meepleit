export class FetchAIFeedback {
    static readonly type = '[GameProfile] FetchAIFeedback';
    constructor(public authUserId: string, public gameId: string) { }
}

export class PatchGameId {
    static readonly type = '[GameProfile] PatchGameId';
    constructor(
        public gameId: string
    ) { }
}

export class ResetGameProfileState {
    static readonly type = '[GameProfile] ResetGameProfileState';
}
