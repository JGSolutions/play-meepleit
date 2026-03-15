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
    variantComponents?: string[];
    faction: string | null;
    uid: string | undefined;
    id?: string;
    outcome: IOutcome | undefined;
    playerCount: number;
    score: number | null;
    scoringType: IScoringType;
    loggedDate: Timestamp | undefined;
    isDraft: boolean;
    notes?: string;
    players: IPlayer[];
}

export interface IPlayer {
    uid: string;
    name: string;
    score: number;
    outcome: IOutcome;
    variantComponent: string;
}
