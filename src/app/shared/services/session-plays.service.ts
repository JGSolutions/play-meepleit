/* eslint-disable @typescript-eslint/no-explicit-any */
import { inject, Injectable } from '@angular/core';
import { addDoc, collection, deleteDoc, doc, DocumentData, DocumentReference, Firestore, getCountFromServer, getDoc, getDocs, limit, orderBy, query, setDoc, Timestamp, where } from '@angular/fire/firestore';
import { ISession } from '../data-access/sessions/sessions.types';

@Injectable()
export class SessionPlaysService {
    private firestore = inject(Firestore);
    private _firestorePath = 'sessionPlays';

    async addSessionPlay(data: Partial<ISession>): Promise<DocumentReference<DocumentData, DocumentData>> {
        return addDoc(collection(this.firestore, this._firestorePath), data);
    }

    async removeSessionPlay(id: string): Promise<void> {
        const ref = doc(this.firestore, `sessionPlays/${id}`);
        return deleteDoc(ref);
    }

    public updateSessionPlay(id: string, payload: Partial<ISession>) {
        const ref = doc(this.firestore, `sessionPlays/${id}`);
        return setDoc(ref, payload, { merge: true });
    }

    async fetchSessionPlayDraft(uid: string): Promise<ISession | undefined> {
        const ref = collection(this.firestore, this._firestorePath);
        const q = query(ref,
            where('isDraft', '==', true),
            where('uid', '==', uid),
            limit(1));

        const snapshot = await getDocs(q);

        if (snapshot.empty) return undefined;

        const doc = snapshot.docs[0];
        return {
            id: doc.id,
            ...doc.data()
        } as ISession;
    }

    async getSessionPlayForId(id: string): Promise<ISession | undefined> {
        const ref = doc(this.firestore, `sessionPlays/${id}`);
        const snapshot = await getDoc(ref);

        if (!snapshot.exists()) return undefined;

        return {
            id: snapshot.id,
            ...snapshot.data(),
        } as ISession;
    }

    async fetchRecentPlays(uid: string, limitNumber = 3): Promise<ISession[]> {
        const ref = collection(this.firestore, this._firestorePath);
        const q = query(ref,
            where('uid', '==', uid),
            where('isDraft', '==', false),
            orderBy('loggedDate', 'desc'),
            limit(limitNumber)
        );

        const snapshot = await getDocs(q);

        return snapshot.docs.map((doc: any) => {
            return {
                id: doc.id,
                ...doc.data()
            }
        });
    }

    async fetchSessionsPlays(uid: string): Promise<ISession[]> {
        const ref = collection(this.firestore, this._firestorePath);
        const q = query(ref,
            where('uid', '==', uid),
            where('isDraft', '==', false)
        );

        const snapshot = await getDocs(q);

        return snapshot.docs.map((doc: any) => {
            return {
                id: doc.id,
                ...doc.data()
            }
        });
    }

    async fetchSessionsPlaysForGame(uid: string, gameId: string): Promise<ISession[]> {
        const ref = collection(this.firestore, this._firestorePath);
        const q = query(ref,
            where('uid', '==', uid),
            where('isDraft', '==', false),
            where('gameId', '==', gameId)
        );

        const snapshot = await getDocs(q);

        return snapshot.docs.map((doc: any) => {
            return {
                id: doc.id,
                ...doc.data()
            }
        });
    }

    public async getSessionPlaysForUser(uid: string, dates: { start: Date, end: Date }): Promise<ISession[]> {
        const ref = collection(this.firestore, this._firestorePath);
        const refq = query(ref, where('uid', '==', uid),
            where("loggedDate", ">=", Timestamp.fromDate(dates.start)),
            where('isDraft', '==', false),
            where("loggedDate", "<", Timestamp.fromDate(dates.end)),
            orderBy('loggedDate', 'desc')
        );
        const snapshot = await getDocs(refq);

        return snapshot.docs.map((doc: any) => {
            return {
                id: doc.id,
                ...doc.data()
            }
        });
    }

    public async getTotalSessionPlaysCount(uid: string): Promise<number> {
        const collectionRef = collection(this.firestore, this._firestorePath);
        const q = query(collectionRef,
            where('uid', '==', uid),
            where('isDraft', '==', false)
        );
        const snapshot = await getCountFromServer(q);
        const count = snapshot.data().count;

        return count;
    }

    // async migratePlaysToPlayersArray(uid: string, name: string): Promise<void> {
    //     const plays = await this.fetchSessionsPlays(uid);
    //     if (plays.length === 0) return;

    //     const batch = writeBatch(this.firestore);

    //     plays.forEach(play => {
    //         if (!play.id) return;

    //         const players = [{
    //             uid: uid,
    //             name: name,
    //             score: play.score ?? null,
    //             outcome: play.outcome ?? IOutcome.LOSE,
    //             variantComponent: ''
    //         }];

    //         const ref = doc(this.firestore, `${this._firestorePath}/${play.id}`);
    //         batch.update(ref, { players });
    //     });

    //     await batch.commit();
    // }
}
