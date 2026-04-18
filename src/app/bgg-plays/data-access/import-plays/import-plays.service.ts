
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { collection, doc, Firestore, getDocs, orderBy, query, where, writeBatch } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ILogPlay } from '../../../shared/types/plays.types';
import { IBGGPlay } from './import-plays.types';
import { sanitizeFirestoreData } from '../../../shared/utils/firestore.utils';

@Injectable()
export class ImportPlaysService {
    private _http = inject(HttpClient);
    private _firestore = inject(Firestore);

    public getImportedPlays(username: string, startDate: string, endDate: string): Observable<IBGGPlay[]> {
        return this._http.get<IBGGPlay[]>(`${environment.cloudServerApi}/plays-by-date?username=${username}&start=${startDate}&end=${endDate}`);
    }

    public async importPlays(plays: ILogPlay[]): Promise<void> {
        const batch = writeBatch(this._firestore);
        const colRef = collection(this._firestore, 'sessionPlays');

        plays.forEach((play) => {
            const docRef = doc(colRef);
            // Firestore doesn't like undefined values, so we sanitize the object using the shared utility
            const sanitizedPlay = sanitizeFirestoreData(play);
            batch.set(docRef, sanitizedPlay);
        });

        return batch.commit();
    }

    public async getAlreadyImportedPlays(uid: string): Promise<ILogPlay[]> {
        const colRef = collection(this._firestore, 'sessionPlays');
        const q = query(
            colRef,
            where('uid', '==', uid),
            where('importedBGGId', '>', 0),
            orderBy('importedBGGId', 'desc')
        );

        const snapshot = await getDocs(q);

        return snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data()
        } as ILogPlay));
    }
}
