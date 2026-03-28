/* eslint-disable @typescript-eslint/no-explicit-any */
import { Timestamp } from "@angular/fire/firestore";
import { ISession } from "../../../shared/data-access/sessions/sessions.types";

export interface SessionPlayStateModel {
    searchedGameResults: any[] | undefined;
    selectedLogPlay: Partial<ISession> | undefined;
    recentPlays: IRecentPlay[] | undefined;
    personalBestScore: number | null;
}

export interface IRecentPlay {
    game: string;
    image: string;
    count: number;
    loggedDate: Timestamp;
    id: string;
}

export interface ILogPlayGame {
    gameId: string;
    gameName: string;
    gameImage: string;
    categories: string[];
    mechanics: string[];
    yearPublished: number;
    publisher: string[];
    designer: string;
}

export interface ISelectedExpansion {
    id: string;
    name: string;
}

export type PlayFlowStep =
    | 'expansion'
    | 'faction'
    | 'scenario'
    | 'summary';
