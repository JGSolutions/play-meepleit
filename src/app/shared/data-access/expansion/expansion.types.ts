import { IGameBoardDetail } from "../../types/board-game.types";

export interface ExpansionStateModel {
    expansionsByGameId: Record<string, IGameBoardDetail[]>;
}
