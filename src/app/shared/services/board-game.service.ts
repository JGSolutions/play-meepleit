import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { algoliasearch, SearchClient } from 'algoliasearch';
import { from, map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { IGameBoardDetail, IGameFeatureDetails } from '../types/board-game.types';
import { doc, Firestore, getDoc, setDoc } from '@angular/fire/firestore';

@Injectable()
export class BoardGameService {
    private _http = inject(HttpClient);
    private firestore = inject(Firestore);
    private _clientAlgoliasearch!: SearchClient;
    private _path = 'game-features';

    constructor() {
        this._clientAlgoliasearch = algoliasearch("QTF97HZ3FM", "b8025f8610551bbec9654cf0fd33997b");
    }

    public getGameDetails(id: string): Observable<IGameBoardDetail> {
        return this._http.get<IGameBoardDetail>(`${environment.cloudServerApi}/game-profile?id=${ id }`);
    }

    public getExpansionsForGame(id: string): Observable<{results: IGameBoardDetail[]}> {
        return this._http.get<{results: IGameBoardDetail[]}>(`${environment.cloudServerApi}/basegame-expansion?id=${ id }`);
    }

    public getFeatureGameDetails(id: string): Observable<IGameFeatureDetails> {
        return this._http.get<IGameFeatureDetails>(`${environment.cloudServerApi}/game-features?id=${ id }`);
    }

    public getFeatureGameDetailsFromFirestore(id: string): Observable<IGameFeatureDetails | null> {
        const docRef = doc(this.firestore, this._path, id);
        return from(getDoc(docRef)).pipe(
            map(snapshot =>
                snapshot.exists()
                    ? (snapshot.data() as IGameFeatureDetails)
                    : null
            )
        );
    }

    public saveFeatureGameDetailsToFirestore(id: string, details: IGameFeatureDetails): Observable<void> {
        const docRef = doc(this.firestore, this._path, id);
        return from(setDoc(docRef, details));
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async fullTextSearch(query: string): Promise<any[]> {
        let filterQuery = '';

        // filterQuery = `yearPublished > 2000 AND rating > 4 AND rank > 0 AND type:"boardgame"`;
        filterQuery = `type:"boardgame"`;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { results }: any = await this._clientAlgoliasearch.search({
            requests: [
            {
                indexName: "bggGames",
                typoTolerance: true,
                minWordSizefor1Typo: 1,
                minWordSizefor2Typos: 6,
                ignorePlurals: true,
                advancedSyntax: true,
                filters: filterQuery,
                hitsPerPage: 20,
                query,
            },
            ],
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return results[0].hits?.map((d: any) => {
            const highlightName = d._highlightResult.name.value;

            return {
                id: d.objectID,
                image: d.image,
                categories: d.categories,
                mechanics: d.mechanics,
                name: highlightName,
                rawName: d.name,
                yearPublished: d.yearPublished,
                rank: d.rank,
                rating: d.rating,
                publisher: d.publisher[0],
                minPlayers: d.minPlayers,
                maxPlayers: d.maxPlayers,
                minPlayTime: d.minPlayTime,
                maxPlayTime: d.maxPlayTime,
                weight: d.weight,
                type: d.type,
            }
        });
    }
}
