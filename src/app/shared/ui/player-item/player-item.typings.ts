import { IOutcome } from "../../types/plays.types";

export interface IPlayerScore {
    uid: string;
    score: number;
}

export interface IPlayerOutcome {
    uid: string;
    outcome: IOutcome;
}
