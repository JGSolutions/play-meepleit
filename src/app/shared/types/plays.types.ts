import { Timestamp } from "@angular/fire/firestore";
import { IScoringType } from "./board-game.types";

export enum IOutcome {
    WIN = 'win',
    LOSE = 'lose',
    DRAW = 'draw'
}
export interface ILogPlay {
    gameId: string;
    gameName: string;
    gameImage: string
    categories: string[];
    mechanics: string[];
    yearPublished: number;
    publisher: string[];
    designer: string;
    expansionIds: string[];
    variantComponents?: string[];
    faction: string | null;
    scenario: string | null;
    outcome: IOutcome | undefined;
    uid: string | undefined;
    id?: string;
    playerCount: number;
    score: number | null;
    scoringType: IScoringType;
    loggedDate: Timestamp | undefined;
    isDraft: boolean;
    notes?: string;
}
