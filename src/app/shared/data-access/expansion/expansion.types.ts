import { IGameFeatureDetails } from "../../types/board-game.types";

export interface ExpansionStateModel {
    expansionsApi: Record<string, IGameFeatureDetails[]>;
}
