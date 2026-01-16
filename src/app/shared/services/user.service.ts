import { Injectable, inject } from '@angular/core';
import { DocumentData, Firestore, doc, getDoc, setDoc } from '@angular/fire/firestore';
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

    public async getUser(uid: string): Promise<DocumentData | undefined> {
        const ref = doc(this.firestore, `users/${uid}`);
        const snapshot = await getDoc(ref);
        return snapshot.exists() ? snapshot.data() : undefined;
    }
}
