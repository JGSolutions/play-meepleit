import { IPlayersListEntry } from './players.types';

export class SetPlayers {
    static readonly type = '[Players] SetPlayers';

    constructor(public players: IPlayersListEntry[]) {}
}

export class ResetPlayersState {
    static readonly type = '[Players] Reset';
}
