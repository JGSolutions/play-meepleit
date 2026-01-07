/* eslint-disable @typescript-eslint/no-explicit-any */
import { inject, Injectable } from '@angular/core';
import { ILogPlay } from '../types/plays.types';
import { addDoc, collection, DocumentData, DocumentReference, Firestore, getDocs, orderBy, query, where } from '@angular/fire/firestore';
@Injectable()
export class LogPlayService {
    private firestore = inject(Firestore);
    private _firestorePath = 'sessionPlays';

    async addLogPlay(data: ILogPlay): Promise<DocumentReference<DocumentData, DocumentData>> {
        return addDoc(collection(this.firestore, this._firestorePath), data);
    }

    async fetchRecentPlays(uid: string): Promise<ILogPlay[]> {
        const ref = collection(this.firestore, this._firestorePath);
        const q = query(ref,
            where('uid', '==', uid),
            orderBy('loggedDate', 'desc')
        );
        // where("userId", "==", currentUserId),
        // orderBy("createdAt", "desc"),
        // limit(8)

        const snapshot = await getDocs(q);

        return snapshot.docs.map((doc: any) => {
            return {
                id: doc.id,
                ...doc.data()
            }
        });
    }

    async fetchLogPlays(uid: string): Promise<ILogPlay[]> {
        const ref = collection(this.firestore, this._firestorePath);
        const q = query(ref, where('uid', '==', uid));

        const snapshot = await getDocs(q);

        return snapshot.docs.map((doc: any) => {
            return {
                id: doc.id,
                ...doc.data()
            }
        });

        // return collectionData(refq, { idField: 'docid' }).pipe(
        //     map((data) => {
        //         return data.map((d: any) => {
        //             return {
        //                 game: d.game,
        //                 expansion: d.expansion,
        //                 isSolo: d.isSolo,
        //                 won: d.won,
        //                 scenario: d.scenario,
        //                 faction: d.faction,
        //                 loggedDate: d.loggedDate,
        //                 uid: d.uid,
        //                 docid: d.docid // ✅ Add this if you need the document ID
        //             }
        //         })
        //     })
        // );
    }
}
