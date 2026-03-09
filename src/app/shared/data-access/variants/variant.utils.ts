import { IStateSliceDefaults, StateSliceName } from "../user/store.models";
import { VariantStateModel } from "./variant.types";

export const variantStateDefaults: IStateSliceDefaults<VariantStateModel> = Object.freeze({
    sliceName: StateSliceName.VARIANTS,
    defaults: {
        variants: undefined,
        variantsByGameId: {},
    }
});
