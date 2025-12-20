import { inject, Injectable } from '@angular/core';
import { addDoc, collection, DocumentData, DocumentReference, Firestore } from '@angular/fire/firestore';
import { ISelectedLogPlay } from '../../log-play/data-access/log-play/log-play.types';

@Injectable()
export class LogPlayService {
    private firestore = inject(Firestore);
    private _path = 'logPlays';

    async addLogPlay(data: ISelectedLogPlay): Promise<DocumentReference<DocumentData, DocumentData>> {
        return addDoc(collection(this.firestore, this._path), data);
    }
}
