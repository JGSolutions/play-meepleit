import { Timestamp } from "@angular/fire/firestore";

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
    expansionId: string;
    expansionName: string;
    expansionImage: string;
    faction: string | null;
    scenario: string | null;
    singlePlayer: boolean | undefined;
    outcome: IOutcome | undefined;
    uid: string | undefined;
    id?: string;
    loggedDate: Timestamp | undefined;
}
