/** Document in `users/{ownerUid}/players/{id}` */
export interface IStoredPlayer {
    id: string;
    name: string;
}

export interface IPlayersListEntry {
    uid: string;
    displayName: string;
    photoURL?: string;
}

export interface PlayersStateModel {
    players: IPlayersListEntry[] | undefined;
}
