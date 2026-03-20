import { Injectable, inject } from '@angular/core';
import {
    addDoc,
    collection,
    CollectionReference,
    doc,
    writeBatch,
    DocumentData,
    DocumentReference,
    Firestore,
    getDocs,
    QueryDocumentSnapshot,
    updateDoc,
} from '@angular/fire/firestore';
import { IPlayer, IPlayerEntryFirestore } from './players.types';

@Injectable({ providedIn: 'root' })
export class PlayersService {
    private readonly firestore = inject(Firestore);

    /** Player name documents live under `players/{uid}/entries/{playerId}`. */
    private playersCollection(ownerUid: string): CollectionReference<IPlayerEntryFirestore, DocumentData> {
        return collection(this.firestore, 'players', ownerUid, 'entries') as CollectionReference<
            IPlayerEntryFirestore,
            DocumentData
        >;
    }

    private playerDoc(ownerUid: string, playerId: string): DocumentReference<IPlayerEntryFirestore, DocumentData> {
        return doc(this.firestore, 'players', ownerUid, 'entries', playerId) as DocumentReference<
            IPlayerEntryFirestore,
            DocumentData
        >;
    }

    async addPlayer(ownerUid: string, name: string): Promise<IPlayer> {
        const ref = await addDoc(this.playersCollection(ownerUid), { name });
        return { uid: ref.id, playerName: name };
    }

    /** Deletes one or more player entry documents in Firestore (batched, max 500 per commit). */
    async deletePlayer(ownerUid: string, playerIds: string[]): Promise<void> {
        if (playerIds.length === 0) return;

        const batchSize = 500;
        for (let i = 0; i < playerIds.length; i += batchSize) {
            const chunk = playerIds.slice(i, i + batchSize);
            const batch = writeBatch(this.firestore);
            for (const playerId of chunk) {
                batch.delete(this.playerDoc(ownerUid, playerId));
            }
            await batch.commit();
        }
    }

    async updatePlayerName(ownerUid: string, playerId: string, name: string): Promise<IPlayer> {
        await updateDoc(this.playerDoc(ownerUid, playerId), { name });
        return { uid: playerId, playerName: name };
    }

    async getPlayersForUid(ownerUid: string): Promise<IPlayer[]> {
        const snapshot = await getDocs(this.playersCollection(ownerUid));
        return snapshot.docs.map((d) => this._snapshotToStoredPlayer(d));
    }

    private _snapshotToStoredPlayer(d: QueryDocumentSnapshot<IPlayerEntryFirestore, DocumentData>): IPlayer {
        const data = d.data();
        return {
            uid: d.id,
            playerName: data.name ?? '',
        };
    }
}
