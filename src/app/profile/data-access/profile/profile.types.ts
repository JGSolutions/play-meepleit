import { Timestamp } from "@angular/fire/firestore";
import { ISession } from "../../../shared/data-access/sessions/sessions.types";

export interface ProfileStateModel {
    sessionPlays: ISession[] | undefined;
    dateFilter: EDateFilter;
    month: string | undefined;
    totalSessionPlaysCount: number | undefined;
}
export interface IStartEndDateFilter {
    start: Date;
    end: Date;
}

export interface IGroupedSessionsPlays {
    id: string;
    game: string;
    gameImage: string;
    played: number;
    totalWins: number;
    trackedDate: Timestamp | undefined;
}

export enum EDateFilter {
    SEVEN_DAYS = '7',
    FOURTEEN_DAYS = '14',
    TWENTY_EIGHT_DAYS = '28',
    LAST_3_MONTHS = '90',
    LAST_6_MONTHS = '180',
    MONTH = 'month',
    CURRENT_MONTH = 'current-month'
}
