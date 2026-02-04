import { IStateSliceDefaults, StateSliceName } from "../../../shared/data-access/user/store.models";
import { IScoringType } from "../../../shared/types/board-game.types";
import { SessionPlayStateModel } from "./session-play.types";

export const sessionPlayStateDefaults: IStateSliceDefaults<SessionPlayStateModel> = Object.freeze({
    sliceName: StateSliceName.SESSION_PLAY,
    defaults: {
        searchedGameResults: undefined,
        expansionsApi: undefined,
        gameFeatureDetails: undefined,
        personalBestScore: null,
        selectedLogPlay: {
            // score: null,
            scoringType: IScoringType.POINTS
        },
        recentPlays: undefined,
    }
});
