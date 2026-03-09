import { IGameFeatureDetails } from "../../types/board-game.types";

export interface VariantStateModel {
    variants: Record<string, IGameFeatureDetails> | undefined;
    variantsByGameId: Record<string, IVariant[]> | undefined;
}

// “deck”, “faction”, “map”, “scenario”, “module”, “expansion”
export enum EVariantType {
    FACTION = 'faction',
    SCENARIO = 'scenario',
    MAP = 'map',
    DECK = 'deck',
    MODULE = 'module',
}

export enum EVariantSource {
    BASE = 'base',
    EXPANSION = 'expansion',
    PROMO = 'promo',
}

export interface IVariant {
    baseGameId?: string;
    name: string;
    type: EVariantType;
    source?: EVariantSource;
    firestoreDocId?: string;
}
