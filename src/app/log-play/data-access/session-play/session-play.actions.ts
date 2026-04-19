import { IUser } from "../../../shared/data-access/user/user.types";
import { IOutcome } from "../../../shared/types/plays.types";

export class FetchPlay {
    static readonly type = '[SessionPlay] FetchPlay';
    constructor(public id: string) { }
}

export class DuplicateSessionPlay {
    static readonly type = '[SessionPlay] DuplicateSessionPlay';
    constructor(public id: string) { }
}


export class SetSessionPlayByProperty {
    static readonly type = '[SessionPlay] SetSessionPlayByProperty';
    constructor(public id: string, public value: unknown, public property: string) { }
}
export class SearchGame {
    static readonly type = '[SessionPlay] SearchGame';
    constructor(public query: string | null, public type = 'boardgame') {}
}

export class StartDraftSessionPlay {
    static readonly type = '[SessionPlay] StartDraftSessionPlay';
    constructor(
        public gameId: string,
        public authUser: IUser
    ) {}
}
export class FetchSessionPlayDraft {
    static readonly type = '[SessionPlay] FetchSessionPlayDraft';
    constructor(
        public uid: string
    ) {}
}

export class FetchHasDraftSessionPlay {
    static readonly type = '[SessionPlay] FetchHasDraftSessionPlay';
    constructor(
        public uid: string
    ) {}
}

export class FetchHighestScoreForGameByUser {
    static readonly type = '[SessionPlay] FetchHighestScoreForGameByUser';
    constructor(
        public gameId: string,
        public uid: string
    ) {}
}

export class FetchedRecentPlayedGames {
    static readonly type = '[LogPlay] FetchedRecentPlayedGames';
    constructor(public uid: string, public limit?: number) {}
}

export class ResetLogPlayState {
    static readonly type = '[LogPlay] ResetLogPlayState';
}

export class ResetSearchResults {
    static readonly type = '[LogPlay] ResetSearchResults';
}

export class RemoveSessionPlay {
    static readonly type = '[SessionPlay] RemoveSessionPlay';
    constructor(public id: string) {}
}

export class SetVariantComponents {
    static readonly type = '[SessionPlay] SetVariantComponents';
    constructor(public id: string, public value: string | string[]) { }
}

export class RemoveVariantComponent {
    static readonly type = '[SessionPlay] RemoveVariantComponent';
    constructor(public sessionPlayId: string, public value: string) { }
}

export class UpdateSelectedPlayer {
    static readonly type = '[SessionPlay] UpdateSelectedPlayer';
    constructor(public uid: string, public property: string, public value: string | number) { }
}

/** Selected roster players to append to the log (`name` is display name). Skips uids already on the log. Omit `uid` for automa/bot rows — the store assigns a synthetic id. */
export class AddPlayersToSessionPlay {
    static readonly type = '[SessionPlay] AddPlayersToSessionPlay';

    constructor(public selectedPlayers: readonly { uid?: string; name: string }[]) {}
}

export class RemovePlayerFromSessionPlay {
    static readonly type = '[SessionPlay] RemovePlayerFromSessionPlay';

    constructor(public uid: string) {}
}

export class UpdateSoloPlayer {
    static readonly type = '[SessionPlay] UpdateSoloPlayer';
    constructor(public uid: string, public value: {
        score: number;
        outcome: IOutcome;
    }) { }
}
