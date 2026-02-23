import { IStateSliceDefaults, StateSliceName } from "../user/store.models";
import { ExpansionStateModel } from "./expansion.types";

export const expansionStateDefaults: IStateSliceDefaults<ExpansionStateModel> = Object.freeze({
    sliceName: StateSliceName.EXPANSIONS,
    defaults: {
        expansionsByGameId: {},
    }
});
