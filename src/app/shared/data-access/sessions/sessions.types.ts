import { Timestamp } from '@angular/fire/firestore';
import { IScoringType } from '../../types/board-game.types';

export interface SessionsStateModel {
    sessionsByGameId: Record<string, ISession[]>;
    sessions: ISession[] | undefined;
}

export enum IOutcome {
    WIN = 'win',
    LOSE = 'lose',
    DRAW = 'draw'
}

export interface ISession {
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