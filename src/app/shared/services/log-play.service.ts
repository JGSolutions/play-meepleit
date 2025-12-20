/* eslint-disable @typescript-eslint/no-explicit-any */
import { inject, Injectable } from '@angular/core';
import { addDoc, collection, collectionData, DocumentData, DocumentReference, Firestore } from '@angular/fire/firestore';
import { ISelectedLogPlay } from '../../log-play/data-access/log-play/log-play.types';
import { map, Observable } from 'rxjs';

@Injectable()
export class LogPlayService {
    private firestore = inject(Firestore);
    private _path = 'logPlays';

    async addLogPlay(data: ISelectedLogPlay): Promise<DocumentReference<DocumentData, DocumentData>> {
        return addDoc(collection(this.firestore, this._path), data);
    }

    public fetchLogPlays(): Observable<ISelectedLogPlay[]> {
        const ref = collection(this.firestore, this._path);

        return collectionData(ref, { idField: 'docid' }).pipe(
            map((data) => {
                return data.map((d: any) => {
                    return {
                        game: d.game,
                        expansion: d.expansion,
                        isSolo: d.isSolo,
                        won: d.won,
                        scenario: d.scenario,
                        faction: d.faction,
                        loggedDate: d.loggedDate,
                        uid: d.uid
                    }
                })
            })
        );
    }

}
