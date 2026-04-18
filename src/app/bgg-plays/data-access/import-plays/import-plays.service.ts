
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { collection, doc, Firestore, writeBatch } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ILogPlay } from '../../../shared/types/plays.types';
import { IBGGPlay } from './import-plays.types';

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
            batch.set(docRef, play);
        });

        return batch.commit();
    }
}
