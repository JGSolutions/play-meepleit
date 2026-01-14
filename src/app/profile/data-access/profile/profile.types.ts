import { ILogPlay } from "../../../shared/types/plays.types";

export interface ProfileStateModel {
    sessionPlays: ILogPlay[] | undefined;
    dateFilter: EDateFilter;
    totalSessionPlaysCount: number | undefined;
}
export interface IStartEndDateFilter {
    start: Date;
    end: Date;
}

export enum EDateFilter {
    SEVEN_DAYS = '7',
    TWENTY_EIGHT_DAYS = '28',
    LAST_MONTH = 'lastMonth'
}
