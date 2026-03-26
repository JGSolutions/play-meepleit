import { ILogPlay } from "../../../shared/data-access/sessions/sessions.types";

export interface ListPlaysStateModel {
    plays: ILogPlay[] | undefined;
}
