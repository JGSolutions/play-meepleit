/* eslint-disable @typescript-eslint/no-explicit-any */
import { inject, Injectable } from '@angular/core';
import { ILogPlay } from '../types/plays.types';
import { addDoc, collection, deleteDoc, doc, DocumentData, DocumentReference, Firestore, getCountFromServer, getDoc, getDocs, limit, orderBy, query, setDoc, Timestamp, where, deleteField } from '@angular/fire/firestore';
@Injectable()
export class SessionPlaysService {
    private firestore = inject(Firestore);
    private _firestorePath = 'sessionPlays';

    async addSessionPlay(data: Partial<ILogPlay>): Promise<DocumentReference<DocumentData, DocumentData>> {
        return addDoc(collection(this.firestore, this._firestorePath), data);
    }

    public async removeSessionPlay(id: string): Promise<void> {
        const ref = doc(this.firestore, `sessionPlays/${id}`);
        return deleteDoc(ref);
    }

    public updateSessionPlay(id: string, payload: Partial<ILogPlay>) {
        const ref = doc(this.firestore, `sessionPlays/${id}`);
        return setDoc(ref, payload, { merge: true });
    }

    public async fetchSessionPlayDraft(uid: string): Promise<ILogPlay | undefined> {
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
        } as ILogPlay;
    }

    public async getSessionPlayForId(id: string): Promise<ILogPlay | undefined> {
        const ref = doc(this.firestore, `sessionPlays/${id}`);
        const snapshot = await getDoc(ref);

        if (!snapshot.exists()) return undefined;

        return {
            id: snapshot.id,
            ...snapshot.data(),
        } as ILogPlay;
    }

    public async fetchRecentPlays(uid: string, limitNumber = 3): Promise<ILogPlay[]> {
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

    public async fetchSessionsPlays(uid: string): Promise<ILogPlay[]> {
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

    public async fetchSessionsPlaysForGame(uid: string, gameId: string): Promise<ILogPlay[]> {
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

    public async migrateGameStats(uid: string): Promise<void> {
        const plays = await this.fetchSessionsPlays(uid);

        const gameStatsMap = new Map<string, { totalScore: number; totalPlays: number; highestScore: number; lowestScore: number }>();

        plays.forEach(play => {
            const gID = play.gameId;
            // Use denormalized userScore if available, otherwise fallback to array search for backward compatibility
            const score = play.userScore ?? play.players.find(p => p.uid === uid)?.score ?? 0;

            const existing = gameStatsMap.get(gID);
            gameStatsMap.set(gID, {
                totalScore: (existing?.totalScore || 0) + score,
                totalPlays: (existing?.totalPlays || 0) + 1,
                highestScore: existing ? Math.max(existing.highestScore, score) : score,
                lowestScore: existing ? Math.min(existing.lowestScore, score) : score
            });
        });

        const batchPromises = Array.from(gameStatsMap.entries()).map(async ([gid, stats]) => {
            const avg = stats.totalPlays > 0 ? stats.totalScore / stats.totalPlays : 0;

            // New path for separated analytical data
            const statsRef = doc(this.firestore, `gameStats/${uid}/games/${gid}`);

            return setDoc(statsRef, {
                totalScore: stats.totalScore,
                totalPlays: stats.totalPlays,
                highestScore: stats.highestScore,
                lowestScore: stats.lowestScore,
                avg
            }, { merge: true });
        });

        await Promise.all(batchPromises);
    }

    public async denormalizeExistingPlays(uid: string): Promise<void> {
        const plays = await this.fetchSessionsPlays(uid);

        const updatePromises = plays.map(async (play) => {
            if (!play.id) return;

            const userPlayer = play.players.find(p => p.uid === uid);
            const userScore = userPlayer?.score ?? 0;
            const userOutcome = userPlayer?.outcome;
            const playerCount = play.players.length;
            const legacyScore = (play as any).score;

            // Only update if fields are missing or different, or if legacy score exists
            if (play.userScore === undefined || play.userOutcome === undefined || play.playerCount === undefined || legacyScore !== undefined) {
                return this.updateSessionPlay(play.id, {
                    userScore,
                    userOutcome,
                    playerCount,
                    score: deleteField()
                } as any);
            }
            return Promise.resolve();
        });

        await Promise.all(updatePromises);
    }

    public async getSessionPlaysForUser(uid: string, dates: { start: Date, end: Date }): Promise<ILogPlay[]> {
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

    public async getHighestScoreForGameByUser(gameId: string, uid: string): Promise<ILogPlay[]> {
        const ref = collection(this.firestore, this._firestorePath);
        const refq = query(ref,
            where('gameId', '==', gameId),
            where('uid', '==', uid),
            orderBy('userScore', 'desc'),
            limit(1)
        );

        const snapshot = await getDocs(refq);

        return snapshot.docs.map((doc: any) => {
            return {
                id: doc.id,
                ...doc.data()
            }
        });
    }

    public async getLowestScoreForGameByUser(gameId: string, uid: string): Promise<ILogPlay[]> {
        const ref = collection(this.firestore, this._firestorePath);
        const refq = query(ref,
            where('gameId', '==', gameId),
            where('uid', '==', uid),
            orderBy('userScore', 'asc'),
            limit(1)
        );

        const snapshot = await getDocs(refq);

        return snapshot.docs.map((doc: any) => {
            return {
                id: doc.id,
                ...doc.data()
            }
        });
    }
}
