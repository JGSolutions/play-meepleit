import { Injectable, inject } from '@angular/core';
import { DocumentData, Firestore, doc, docData, setDoc } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { IUser } from '../data-access/user/user.types';

@Injectable({ providedIn: 'root' })
export class UserService {
    firestore: Firestore;

    constructor() {
        this.firestore = inject(Firestore);
    }

    public updateAccount(data: IUser) {
        const ref = doc(this.firestore, `users/${data.uid}`);
        return setDoc(ref, data, { merge: true });
    }

    public getUser(uid: string): Observable<DocumentData | undefined> {
        const ref = doc(this.firestore, `users/${uid}`);
        return docData(ref);
    }
}
