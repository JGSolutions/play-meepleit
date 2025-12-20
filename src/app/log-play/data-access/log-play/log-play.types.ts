/* eslint-disable @typescript-eslint/no-explicit-any */
import { IGameBoardDetail, IGameFeatureDetails } from "../../../shared/types/board-game.types";
import { ILogPlay } from "../../../shared/types/log-play.types";

export interface LogPlayStateModel {
    searchedGameResults: any[] | undefined;
    expansionsApi: IGameBoardDetail[] | undefined;
    gameFeatureDetails: Record<string, IGameFeatureDetails> | undefined;
    selectedLogPlay: ILogPlay;
}

export type PlayFlowStep =
    | 'expansion'
    | 'faction'
    | 'scenario'
    | 'summary';
