import { ISession } from "../../../shared/data-access/sessions/sessions.types";

export interface ListPlaysStateModel {
    sessionPlayDraft: ISession | undefined;
}
