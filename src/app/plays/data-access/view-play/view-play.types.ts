// import { ILogPlay } from "../../../shared/types/plays.types";

import { IGameBoardDetail } from "../../../shared/types/board-game.types";

export interface ViewPlayStateModel {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    sessionPlay: any | undefined;
    expansionsApi: IGameBoardDetail[] | undefined;
}
