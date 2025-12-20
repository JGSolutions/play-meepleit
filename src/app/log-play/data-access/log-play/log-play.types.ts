import { FieldValue } from "@angular/fire/firestore";
import { IGameBoardDetail, IGameFeatureDetails } from "../../../shared/types/board-game.types";

export interface LogPlayStateModel {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    searchedGameResults: any[] | undefined;
    expansionsApi: IGameBoardDetail[] | undefined;
    gameFeatureDetails: Record<string, IGameFeatureDetails> | undefined;
    selectedLogPlay: ISelectedLogPlay;
}

export interface ISelectedLogPlay {
    game: ISelectedGame | undefined;
    expansion: ISelectedExpansion | undefined;
    faction: string | undefined;
    scenario: string | undefined;
    isSolo: boolean | undefined;
    won: boolean | undefined;
    uid: string | undefined;
    loggedDate: FieldValue | undefined;
}
export interface ISelectedGame {
    id: string;
    name: string;
    image: string
    categories: string[];
    mechanics: string[];
    yearPublished: number;
}

export interface ISelectedExpansion {
    id: string;
    name: string;
    image: string
}

export type PlayFlowStep =
    | 'expansion'
    | 'faction'
    | 'scenario'
    | 'summary';
