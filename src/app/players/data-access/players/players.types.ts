export interface IPlayerEntryFirestore {
    name: string;
}

export interface IPlayer {
    uid: string;
    playerName: string;
    photoURL?: string;
}

export interface PlayersStateModel {
    players: IPlayer[] | undefined;
}
