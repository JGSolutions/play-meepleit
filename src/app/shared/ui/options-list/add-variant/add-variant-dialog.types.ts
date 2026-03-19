import { EVariantSource, EVariantType } from "../../../data-access/variants/variant.types";

export interface IAddVariantDialogData {
    type: EVariantType;
    source: EVariantSource;
    title: string;
}
