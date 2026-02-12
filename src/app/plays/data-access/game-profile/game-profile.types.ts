import { ILogPlay } from "../../../shared/types/plays.types";

export interface IAIFeedback {
    summary: string;
}

export interface GameProfileStateModel {
    plays: ILogPlay[] | undefined;
    aiFeedback: IAIFeedback | undefined;
}
