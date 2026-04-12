import { ILogPlay } from "../../../shared/types/plays.types";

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
