import { Timestamp } from "@angular/fire/firestore";
import { IScoringType } from "./board-game.types";

export enum IOutcome {
    WIN = 'win',
    LOSE = 'lose',
    DRAW = 'draw'
}
export interface INotesAnalysis {
    keyMoment?: string;
    lessonCandidate?: string;
    aiInsights: string;
    summary: string;
    negatives: {
        severity: string;
        category: string;
        text: string;
    }[];
    positives: {
        category: string;
        text: string;
    }[];
    potentialWeaknessFlag: {
        recommendation: string;
        category: string;
        weakness: string;
    };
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
    uid: string | undefined;
    id?: string;
    scoringType: IScoringType;
    isDraft: boolean;
    notes?: string;
    userScore?: number;
    userOutcome?: IOutcome;
    playerCount: number;
    players: IPlayer[];
    loggedDate?: Timestamp;
    notesAnalysis?: INotesAnalysis;
    importedBGGId?: number;
}

export interface IPlayer {
    uid: string;
    name: string | undefined;
    score: number;
    outcome: IOutcome;
    variantComponent: string;
}
