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

    public addFaction(id: string, faction: string): Observable<void> {
        const docRef = doc(this.firestore, this._path, id);
        return from(updateDoc(docRef, {
            factions: arrayUnion(faction)
        }));
    }

    public editFaction(id: string, oldFaction: string, newFaction: string): Observable<void> {
        const docRef = doc(this.firestore, this._path, id);
        return from(updateDoc(docRef, {
            factions: arrayRemove(oldFaction)
        })).pipe(
            switchMap(() => updateDoc(docRef, {
                factions: arrayUnion(newFaction)
            }))
        );
    }
}
