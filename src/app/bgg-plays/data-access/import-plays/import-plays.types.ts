import { ILogPlay } from "../../../shared/types/plays.types";

export interface IImportPlaysResponse {
    comments: string;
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
        players: {
            player: {
                name: string;
                new: number;
                rating: number;
                score: number;
                win: number;
                username: string
                userid: number;
            }[];
        }
    }
}

export interface ImportPlaysStateModel {
    bggUsername: string | null;
    isSyncing: boolean;
    importedPlays: ILogPlay[];
    // importedPlaysByGameId: Record<string, ILogPlay[]>;
    error: string | null;
}

export const importPlaysStateDefaults: ImportPlaysStateModel = {
    bggUsername: null,
    isSyncing: false,
    importedPlays: [],
    error: null,
};
