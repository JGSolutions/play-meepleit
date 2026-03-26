import { IOutcome } from "../../data-access/sessions/sessions.types";

export interface IPlayerScore {
    uid: string;
    score: number;
}

export interface IPlayerOutcome {
    uid: string;
    outcome: IOutcome;
}
