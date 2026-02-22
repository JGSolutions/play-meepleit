/* eslint-disable @typescript-eslint/no-explicit-any */
import { Timestamp } from "@angular/fire/firestore";
import { ILogPlay } from "../../../shared/types/plays.types";

export interface SessionPlayStateModel {
    searchedGameResults: any[] | undefined;
    selectedLogPlay: Partial<ILogPlay> | undefined;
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
    yearPublished: number;
    image: string;
}

export type PlayFlowStep =
    | 'expansion'
    | 'faction'
    | 'scenario'
    | 'summary';
