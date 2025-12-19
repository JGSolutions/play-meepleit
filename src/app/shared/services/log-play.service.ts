import { inject, Injectable } from '@angular/core';
import { addDoc, collection, Firestore } from '@angular/fire/firestore';

@Injectable()
export class LogPlayService {
    private firestore = inject(Firestore);
    private _path = 'logPlays';

    async logPlay() {
        // {
        //     uid,
        //     challengeId,
        //     joinedDate: serverTimestamp()
        // }
        return addDoc(collection(this.firestore, this._path), {});
    }
}
