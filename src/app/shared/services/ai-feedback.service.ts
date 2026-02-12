import { Injectable, inject } from '@angular/core';
import { Firestore, doc, getDoc } from '@angular/fire/firestore';

@Injectable()
export class AIFeedbackService {
    firestore: Firestore;

    constructor() {
        this.firestore = inject(Firestore);
    }

    public async getGameInsights(authUserId: string, gameId: string) {
        const ref = doc(this.firestore, `preNotesInsights/${authUserId}/insights/${gameId}`);
        const snapshot = await getDoc(ref);
        return snapshot.exists() ? snapshot.data() : undefined;
    }
}
