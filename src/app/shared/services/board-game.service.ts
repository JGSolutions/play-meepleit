import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { algoliasearch, SearchClient } from 'algoliasearch';
import { collection, Firestore, getDocs, query, where } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { IBoardGame } from '../data-access/board-game/board-game.types';
import { IGameBoardDetail } from '../types/board-game.types';
import { environment } from '../../../environments/environment';
import { generatedEnv } from '../../../environments/env.generated';

@Injectable()
export class BoardGameService {
    private _http = inject(HttpClient);
    private _clientAlgoliasearch!: SearchClient;
    private firestore = inject(Firestore);
    private _firestorePath = 'bggGames';

    constructor() {
        this._clientAlgoliasearch = algoliasearch(generatedEnv.algoliaAppId, generatedEnv.algoliaApiKey);
    }

    public async getBoardGameDetails(id: string): Promise<IBoardGame[]> {
        const ref = collection(this.firestore, this._firestorePath);
        const q = query(ref, where('id', '==', id));

        const snapshot = await getDocs(q);

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return snapshot.docs.map((doc: any) => {
            return {
                gameId: doc.id,
                gameName: doc.data().name,
                gameImage: doc.data().image,
                categories: doc.data().categories,
                mechanics: doc.data().mechanics,
                yearPublished: doc.data().yearPublished,
                publisher: doc.data().publisher,
                designer: doc.data().designer,
            }
        });
    }

    public getExpansionsForGame(id: string): Observable<{results: IGameBoardDetail[]}> {
        return this._http.get<{results: IGameBoardDetail[]}>(`${environment.cloudServerApi}/basegame-expansion?id=${ id }`);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any

    public async fullTextSearch(query: string, type = 'boardgame'): Promise<any[]> {
        let filterQuery = '';

        // filterQuery = `yearPublished > 2000 AND rating > 4 AND rank > 0 AND type:"boardgame"`;
        if (type !== 'both') {
            filterQuery = `type:"${ type }"`;
        } else {
            filterQuery = `(type:"boardgame" OR type:"boardgameexpansion")`;
        }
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
                // filters: filterQuery,
                filters: `${filterQuery} AND NOT name:promo AND NOT name:cards`,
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
