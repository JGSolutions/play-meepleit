import { inject, Injectable } from '@angular/core';
import { from, map, Observable, switchMap } from 'rxjs';
import { IGameFeatureDetails } from '../types/board-game.types';
import { arrayRemove, arrayUnion, doc, Firestore, getDoc, setDoc, updateDoc } from '@angular/fire/firestore';
import { IVariant } from '../data-access/variants/variant.types';

@Injectable()
export class VariantService {
    private firestore = inject(Firestore);
    private _path = 'gameFeatures';
    private _pathVariant = 'variants';

    public getVariants(id: string): Observable<IGameFeatureDetails | null> {
        const docRef = doc(this.firestore, this._path, id);
        return from(getDoc(docRef)).pipe(
            map(snapshot =>
                snapshot.exists()
                    ? (snapshot.data() as IGameFeatureDetails)
                    : null
            )
        );
    }

    public saveVariants(id: string, details: IGameFeatureDetails): Observable<void> {
        const docRef = doc(this.firestore, this._path, id);
        return from(setDoc(docRef, details));
    }

    public addVariantForGame(id: string, feature: string, property: 'factions' | 'scenarios'): Observable<void> {
        const docRef = doc(this.firestore, this._path, id);
        return from(updateDoc(docRef, {
            [property]: arrayUnion(feature)
        }));
    }

    public editVariantForGame(id: string, oldFeature: string, newFeature: string, property: 'factions' | 'scenarios'): Observable<void> {
        const docRef = doc(this.firestore, this._path, id);
        return from(updateDoc(docRef, {
            [property]: arrayRemove(oldFeature)
        })).pipe(
            switchMap(() => updateDoc(docRef, {
                [property]: arrayUnion(newFeature)
            }))
        );
    }

    // public getVariantsFromAIForGame(id: string): Observable<IGameFeatureDetails> {
    //     return this._http.get<IGameFeatureDetails>(`${environment.cloudServerApi}/game-features?id=${ id }`);
    // }

    public getVariantsForGame(id: string): Observable<IVariant[] | null> {
        const docRef = doc(this.firestore, this._pathVariant, id);
        return from(getDoc(docRef)).pipe(
            map(snapshot =>
                snapshot.exists()
                    ? (snapshot.data() as IVariant[])
                    : null
            )
        );
    }

    public addVariant(id: string, feature: string, property: 'factions' | 'scenarios'): Observable<void> {
        const docRef = doc(this.firestore, this._path, id);
        return from(updateDoc(docRef, {
            [property]: arrayUnion(feature)
        }));
    }

    // public saveVariant(id: string, details: unknown): Observable<void> {
    //     const docRef = doc(this.firestore, this._pathVariant, id);
    //     return from(setDoc(docRef, details));
    // }
}
