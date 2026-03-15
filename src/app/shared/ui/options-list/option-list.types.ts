import { Signal } from "@angular/core";
import { IOptionsListContent } from "./options-list-content.types";
import { EVariantSource, EVariantType } from "../../data-access/variants/variant.types";

export interface IOptionListData {
    gameId: string;
    list: Signal<IOptionsListContent[]>;
    title?: string;
    variantType: { type: EVariantType; source: EVariantSource };
}

export interface IEmptyState {
    icon: string;
    title: string;
    message: string;
}
