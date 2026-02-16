import { Injectable, inject } from '@angular/core';
import { Firestore, doc, getDoc } from '@angular/fire/firestore';
import { IAIFeedback } from '../../plays/data-access/game-profile/game-profile.types';

@Injectable()
export class AIFeedbackService {
    firestore: Firestore;

    constructor() {
        this.firestore = inject(Firestore);
    }

    public async getGameInsights(authUserId: string, gameId: string): Promise<IAIFeedback | undefined> {
        const ref = doc(this.firestore, `preNotesInsights/${authUserId}/insights/${gameId}`);
        const snapshot = await getDoc(ref);

        return snapshot.exists() ? snapshot.data() as IAIFeedback : undefined;
    }
}
