import { ILogPlay } from "../../../shared/types/plays.types";

export interface ProfileStateModel {
    plays: ILogPlay[] | undefined;
    dateFilter: string;
}
export interface IStartEndDateFilter {
    start: Date;
    end: Date;
}
