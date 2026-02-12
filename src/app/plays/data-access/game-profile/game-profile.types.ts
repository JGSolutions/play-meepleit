import { ILogPlay } from "../../../shared/types/plays.types";

export interface IAIFeedback {
    commonPitfall: {
        frequency: string;
        impact: string;
        pattern: string;
    }
}

export interface GameProfileStateModel {
    plays: ILogPlay[] | undefined;
    aiFeedback: IAIFeedback | undefined;
}
