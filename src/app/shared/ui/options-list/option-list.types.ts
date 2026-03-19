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
