import { ISession } from "../../../shared/data-access/sessions/sessions.types";

export interface ListPlaysStateModel {
    plays: ISession[] | undefined;
    sessionPlayDraft: ISession | undefined;
}
