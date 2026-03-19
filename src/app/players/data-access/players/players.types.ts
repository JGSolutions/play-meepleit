/** Fields on each Firestore doc under `players/{ownerUid}/entries/{id}` */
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
