import { IPlayer } from './players.types';

export class SetPlayers {
    static readonly type = '[Players] SetPlayers';

    constructor(public players: IPlayer[]) {}
}

export class ResetPlayersState {
    static readonly type = '[Players] Reset';
}
