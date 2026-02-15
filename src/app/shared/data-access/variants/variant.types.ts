import { IGameFeatureDetails } from "../../types/board-game.types";

export interface VariantStateModel {
    variants: Record<string, IGameFeatureDetails> | undefined;
}
