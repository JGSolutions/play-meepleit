import { inject, Injectable } from '@angular/core';
import { forkJoin, from, map, Observable } from 'rxjs';
import { addDoc, collection, doc, DocumentReference, Firestore, getDocs, setDoc } from '@angular/fire/firestore';
import { EVariantSource, EVariantType, IVariant } from '../data-access/variants/variant.types';

@Injectable()
export class VariantService {
    private firestore = inject(Firestore);
    private _pathVariant = 'variants';

    public getVariantsForGame(ids: string[]): Observable<(IVariant[] | null)[]> {
        return forkJoin(
            ids.map((id) => {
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
            })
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
        return from(setDoc(docRef, variant, { merge: true }));
    }
}
