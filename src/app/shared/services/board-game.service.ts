import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { algoliasearch, SearchClient } from 'algoliasearch';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { IGameBoardDetail, IGameFeatureDetails } from '../types/board-game.types';
import { collection, Firestore, getDocs, query, where } from '@angular/fire/firestore';
import { ILogPlayGame } from '../../log-play/data-access/session-play/session-play.types';
import { IBoardGame } from '../data-access/board-game/board-game.types';

@Injectable()
export class BoardGameService {
    private _http = inject(HttpClient);
    private _clientAlgoliasearch!: SearchClient;
    private firestore = inject(Firestore);
    private _firestorePath = 'bggGames';

    constructor() {
        this._clientAlgoliasearch = algoliasearch("QTF97HZ3FM", "b8025f8610551bbec9654cf0fd33997b");
    }

    /**
     * Get game details directly from firestore
     *
     * @param id
     * @returns
     */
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

    /**
     * Get multiple board game details from firestore
     *
     * @param ids
     * @returns
     */
    public async getBoardGamesByIds(ids: string[]): Promise<ILogPlayGame[]> {
        if (!ids || ids.length === 0) {
            return [];
        }

        const ref = collection(this.firestore, this._firestorePath);
        const q = query(ref, where('id', 'in', ids));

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

    public getGameFeaturesFromAI(id: string): Observable<IGameFeatureDetails> {
        return this._http.get<IGameFeatureDetails>(`${environment.cloudServerApi}/game-features?id=${ id }`);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async fullTextSearch(query: string, type = 'boardgame'): Promise<any[]> {
        let filterQuery = '';

        // filterQuery = `yearPublished > 2000 AND rating > 4 AND rank > 0 AND type:"boardgame"`;
        filterQuery = `type:"${ type }"`;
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
