/* eslint-disable @typescript-eslint/no-explicit-any */
import { IGameBoardDetail, IGameFeatureDetails } from "../../../shared/types/board-game.types";
import { ILogPlay } from "../../../shared/types/plays.types";

export interface LogPlayStateModel {
    searchedGameResults: any[] | undefined;
    expansionsApi: IGameBoardDetail[] | undefined;
    gameFeatureDetails: Record<string, IGameFeatureDetails> | undefined;
    selectedLogPlay: ILogPlay | undefined;
}

export interface ILogPlayGame {
    gameId: string;
    gameName: string;
    gameImage: string;
    categories: string[];
    mechanics: string[];
    yearPublished: number;
}

export interface ILogPlayExpansion {
    id: string;
    name: string;
    image: string;
    expansionIds: string[];
}

export type PlayFlowStep =
    | 'expansion'
    | 'faction'
    | 'scenario'
    | 'summary';
