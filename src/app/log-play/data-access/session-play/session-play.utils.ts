import { IStateSliceDefaults, StateSliceName } from "../../../shared/data-access/user/store.models";
import { SessionPlayStateModel } from "./session-play.types";

export const sessionPlayStateDefaults: IStateSliceDefaults<SessionPlayStateModel> = Object.freeze({
    sliceName: StateSliceName.SESSION_PLAY,
    defaults: {
        searchedGameResults: undefined,
        expansionsApi: undefined,
        gameFeatureDetails: undefined,
        selectedLogPlay: undefined,
        recentPlays: undefined,
    }
});
