import { IGameBoardDetail, IGameFeatureDetails } from "../../../shared/types/board-game.types";

export interface LogPlayStateModel {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    searchedGameResults: any[] | undefined;
    expansionsApi: IGameBoardDetail[] | undefined;
    featureGameDetails: Record<string, IGameFeatureDetails> | undefined;
}

export type PlayFlowStep =
    | 'expansion'
    | 'faction'
    | 'scenario'
    | 'summary';
