import { IPlayer } from './players.types';

export class FetchPlayers {
    static readonly type = '[Players] FetchPlayers';

    constructor(public ownerUid: string) {}
}

export class AddPlayer {
    static readonly type = '[Players] AddPlayer';

    constructor(public ownerUid: string, public name: string) {}
}

export class UpdatePlayer {
    static readonly type = '[Players] UpdatePlayer';

    constructor(public ownerUid: string, public playerId: string, public name: string) {}
}

export class DeletePlayer {
    static readonly type = '[Players] DeletePlayer';

    constructor(public ownerUid: string, public playerIds: string[]) {}
}

export class SetPlayers {
    static readonly type = '[Players] SetPlayers';

    constructor(public players: IPlayer[]) {}
}

export class ResetPlayersState {
    static readonly type = '[Players] Reset';
}
