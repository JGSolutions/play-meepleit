import { EVariantSource, EVariantType } from "../../data-access/variants/variant.types";
import { IOptionsListContent } from "./options-list-content.types";

export interface IOptionListData {
    gameId: string;
    list: IOptionsListContent[];
    type: EVariantType;
    source: EVariantSource;
    title?: string;
}
