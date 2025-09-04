import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { algoliasearch, SearchClient } from 'algoliasearch';
// import { environment } from '../../../../environments/environment';
// import { IGameBoardDetails } from '../../types/game.types';
import { Observable } from 'rxjs';

@Injectable()
export class SearchBoardGamesService {
    private _clientAlgoliasearch!: SearchClient;

    constructor(private _http: HttpClient) {
        this._clientAlgoliasearch = algoliasearch("QTF97HZ3FM", "b8025f8610551bbec9654cf0fd33997b");
    }

    // public getGameDetails(id: string): Observable<IGameBoardDetails> {
    //     return this._http.get<IGameBoardDetails>(`${environment.cloudServerApi}/game-profile?id=${ id }`);
    // }

    async fullTextSearch(query: string): Promise<any[]> {
        let filterQuery = '';

        // filterQuery = `yearPublished > 2000 AND rating > 4 AND rank > 0 AND type:"boardgame"`;
        filterQuery = `yearPublished > 2004 AND rating > 4`;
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
                hitsPerPage: 60,
                query,
            },
          ],
        });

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
