import { Timestamp } from "@angular/fire/firestore";
import { IOutcome } from "../../../shared/data-access/sessions/sessions.types";
import { IScoringType } from "../../../shared/types/board-game.types";

export interface IGameProfileItem {
    id: string;
    gameId: string;
    gameName: string;
    score: number | null;
    outcome: IOutcome;
    loggedDate: Timestamp;
    scoringType: IScoringType;
    expansions?: string[];
    faction?: string;
}
