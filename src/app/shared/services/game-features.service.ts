import { inject, Injectable } from '@angular/core';
import { from, map, Observable } from 'rxjs';
import { IGameFeatureDetails } from '../types/board-game.types';
import { doc, Firestore, getDoc, setDoc } from '@angular/fire/firestore';

@Injectable()
export class GameFeaturesService {
    private firestore = inject(Firestore);
    private _path = 'gameFeatures';

    public getGameFeatures(id: string): Observable<IGameFeatureDetails | null> {
        const docRef = doc(this.firestore, this._path, id);
        return from(getDoc(docRef)).pipe(
            map(snapshot =>
                snapshot.exists()
                    ? (snapshot.data() as IGameFeatureDetails)
                    : null
            )
        );
    }

    public saveGameFeatures(id: string, details: IGameFeatureDetails): Observable<void> {
        const docRef = doc(this.firestore, this._path, id);
        return from(setDoc(docRef, details));
    }
}
