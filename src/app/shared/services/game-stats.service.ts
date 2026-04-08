import { inject, Injectable } from '@angular/core';
import { collection, doc, Firestore, getDoc, getDocs, setDoc } from '@angular/fire/firestore';
import { IGameStats } from '../../plays/data-access/game-stats/game-stats.types';

@Injectable({
    providedIn: 'root'
})
export class GameStatsService {
    private firestore = inject(Firestore);

    public async fetchGameStats(uid: string): Promise<IGameStats[]> {
        const ref = collection(this.firestore, `gameStats/${uid}/games`);
        const snapshot = await getDocs(ref);

        return snapshot.docs.map(doc => {
            return {
                id: doc.id,
                ...doc.data()
            } as IGameStats;
        });
    }

    public async fetchGameStatsForId(uid: string, gameId: string): Promise<IGameStats | undefined> {
        const ref = doc(this.firestore, `gameStats/${uid}/games/${gameId}`);
        const snapshot = await getDoc(ref);

        if (!snapshot.exists()) return undefined;

        return {
            id: snapshot.id,
            ...snapshot.data()
        } as IGameStats;
    }

    public async updateGameStats(uid: string, gameId: string, stats: Partial<{ totalPlays: number; totalScore: number; avg: number }>): Promise<void> {
        const statsRef = doc(this.firestore, `gameStats/${uid}/games/${gameId}`);
        return setDoc(statsRef, stats, { merge: true });
    }
}
