import { inject, Injectable } from '@angular/core';
import { from, map, Observable } from 'rxjs';
import { IGameFeatureDetails } from '../types/board-game.types';
import { addDoc, collection, doc, DocumentReference, Firestore, getDoc, getDocs, setDoc } from '@angular/fire/firestore';
import { EVariantSource, EVariantType, IVariant } from '../data-access/variants/variant.types';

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

    // public getVariantsFromAIForGame(id: string): Observable<IGameFeatureDetails> {
    //     return this._http.get<IGameFeatureDetails>(`${environment.cloudServerApi}/game-features?id=${ id }`);
    // }

    public getVariantsForGame(id: string): Observable<IVariant[] | null> {
        const colRef = collection(this.firestore, this._pathVariant, id, 'list');
        return from(getDocs(colRef)).pipe(
            map(snapshot =>
                snapshot.empty
                    ? null
                    : snapshot.docs.map(doc => ({
                        ...(doc.data() as IVariant),
                        docId: doc.id,
                        baseGameId: id
                    }))
            )
        );
    }

    /** Adds a variant; Firestore auto-generates the document ID. Returns the new doc ref so callers get the id. */
    public addVariant(gameId: string, name: string, type: EVariantType, source: EVariantSource): Observable<DocumentReference> {
        const variant: Omit<IVariant, 'docId' | 'baseGameId'> = {
            name,
            type,
            source
        };
        const colRef = collection(this.firestore, this._pathVariant, gameId, 'list');
        return from(addDoc(colRef, variant));
    }

    public editVariant(gameId: string, variantId: string, name: string): Observable<void> {
        const variant: Omit<IVariant, 'docId' | 'baseGameId' | 'type' | 'source'> = {
            name
        };
        const docRef = doc(this.firestore, this._pathVariant, gameId, 'list', variantId);
        return from(setDoc(docRef, variant));
    }
}
