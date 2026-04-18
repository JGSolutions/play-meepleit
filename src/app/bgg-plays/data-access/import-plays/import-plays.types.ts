import { IPlayer } from '../../../shared/types/plays.types';

export interface IImportedPlay {
    bggPlayId: number;
    date: string;
    gameName: string;
    bggId: string;
    alreadyImported: boolean;
    players: IPlayer[];
    disable: boolean;
    notes?: string;
}

export interface IBoardGameInfo {
    image: string;
    categories: string[];
    mechanics: string[];
    yearPublished: number;
    publisher: string[];
    designer: string;
}
export interface IBGGPlayer {
    username: string;
    userid: number;
    name: string;
    startposition: string;
    color: string;
    score: number;
    new: number;
    rating: number;
    win: number;
}

export interface IBGGPlay {
    comments: string;
    id: number;
    date: string;
    bggImportId: string;
    plays: string;
    item: {
        name: string;
        objectid: string;
        objecttype: string;
        subtypes: {
            subtype: {
                value: string;
            }
        },
        length: number;
        location: string;
    }
    players: {
        player: IBGGPlayer[];
    }
}

export interface ImportPlaysStateModel {
    bggUsername: string | null;
    isSyncing: boolean;
    importedPlays: IBGGPlay[] | undefined;
    selectedBggPlays: string[];
    alreadyImportedBggIds: number[];
    error: string | null;
    boardGameInfo: Record<string, IBoardGameInfo>;
}

export const importPlaysStateDefaults: ImportPlaysStateModel = {
    bggUsername: null,
    isSyncing: false,
    importedPlays: undefined,
    selectedBggPlays: [],
    alreadyImportedBggIds: [],
    error: null,
    boardGameInfo: {},
};
