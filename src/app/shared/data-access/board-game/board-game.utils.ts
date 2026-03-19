import { IStateSliceDefaults, StateSliceName } from "../user/store.models";
import { BoardGameStateModel } from "./board-game.types";

export const boardGameStateDefaults: IStateSliceDefaults<BoardGameStateModel> = Object.freeze({
    sliceName: StateSliceName.BOARD_GAMES,
    defaults: {
        boardGameById: {},
    }
});
