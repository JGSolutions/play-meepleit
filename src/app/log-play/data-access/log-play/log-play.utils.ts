import { IStateSliceDefaults, StateSliceName } from "../../../shared/data-access/user/store.models";
import { LogPlayStateModel } from "./log-play.types";

export const logPlayStateDefaults: IStateSliceDefaults<LogPlayStateModel> = Object.freeze({
    sliceName: StateSliceName.LOG_PLAY,
    defaults: {
        searchedGameResults: undefined,
        expansionsApi: undefined,
        gameFeatureDetails: undefined,
        selectedLogPlay: undefined,
        recentPlays: undefined,
    }
});
