import { Signal } from "@angular/core";
import { EVariantSource, EVariantType } from "../../data-access/variants/variant.types";
import { IVariantList } from "./variant-list/variant-list.types";

export interface IOptionListData {
    gameId: string;
    list: Signal<IVariantList[]>;
    title?: string;
    variantType: { type: EVariantType; source: EVariantSource };
}

export interface IEmptyState {
    icon: string;
    title: string;
    message: string;
}

export const getEmptyState = (type: EVariantType): IEmptyState => {
    switch (type) {
        case EVariantType.FACTION:
            return {
                icon: 'rocket_launch',
                title: 'No Faction(s) Available',
                message: 'You may add new factions.'
            };
        case EVariantType.MODULE:
            return {
                icon: 'extension_off',
                title: 'No Expansion(s) Available',
                message: 'You may add new expansions.'
            };
        default:
            return {
                icon: 'extension_off',
                title: 'No Expansion(s) Available',
                message: 'You may add new expansions.'
            };
    }
};
