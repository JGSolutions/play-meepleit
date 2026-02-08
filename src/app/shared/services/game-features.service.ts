import { inject, Injectable } from '@angular/core';
import { from, map, Observable, switchMap } from 'rxjs';
import { IGameFeatureDetails } from '../types/board-game.types';
import { arrayRemove, arrayUnion, doc, Firestore, getDoc, setDoc, updateDoc } from '@angular/fire/firestore';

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

    public addGameFeature(id: string, feature: string, property: 'factions' | 'scenarios'): Observable<void> {
        const docRef = doc(this.firestore, this._path, id);
        return from(updateDoc(docRef, {
            [property]: arrayUnion(feature)
        }));
    }

    public editGameFeature(id: string, oldFeature: string, newFeature: string, property: 'factions' | 'scenarios'): Observable<void> {
        const docRef = doc(this.firestore, this._path, id);
        return from(updateDoc(docRef, {
            [property]: arrayRemove(oldFeature)
        })).pipe(
            switchMap(() => updateDoc(docRef, {
                [property]: arrayUnion(newFeature)
            }))
        );
    }
}
