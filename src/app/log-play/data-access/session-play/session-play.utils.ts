import { IStateSliceDefaults, StateSliceName } from "../../../shared/data-access/user/store.models";
import { IScoringType } from "../../../shared/types/board-game.types";
import { IOutcome, IPlayer } from "../../../shared/data-access/sessions/sessions.types";
import { SessionPlayStateModel } from "./session-play.types";

export const sessionPlayStateDefaults: IStateSliceDefaults<SessionPlayStateModel> = Object.freeze({
    sliceName: StateSliceName.SESSION_PLAY,
    defaults: {
        searchedGameResults: undefined,
        personalBestScore: null,
        selectedLogPlay: {
            // score: null,
            scoringType: IScoringType.POINTS
        },
        recentPlays: undefined,
    }
});

/** Highest score wins; sole leader → WIN, tied leaders → DRAW, others → LOSE. */
export const playersWithOutcomesFromScores = (players: IPlayer[]): IPlayer[] => {
    if (players.length === 0) return players;

    const maxScore = Math.max(...players.map((p) => p.score ?? 0));
    const topCount = players.filter((p) => (p.score ?? 0) === maxScore).length;

    return players.map((p) => {
        const atTop = (p.score ?? 0) === maxScore;
        if (!atTop) {
            return { ...p, outcome: IOutcome.LOSE };
        }
        return { ...p, outcome: topCount === 1 ? IOutcome.WIN : IOutcome.DRAW };
    });
}