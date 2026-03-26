import { ILogPlay } from "../../../shared/data-access/sessions/sessions.types";

export interface IAIFeedback {
    commonPitfall: {
        frequency: string;
        impact: string;
        pattern: string;
    },
    factionInsight?: string;
    winRate: {
        current: string;
        trend: string;
    },
    positiveTrend: {
        evidence: string;
        pattern: string;
    },
    reminders: {
        category: string;
        text: string;
        urgency: string;
    }[]
}

export interface GameProfileStateModel {
    plays: ILogPlay[] | undefined;
    aiFeedback: IAIFeedback | undefined;
}

export interface IBaseAndExpansionStats {
    baseGame: {
        winRate: number;
        avgScore: number;
        plays: number
    };
    withExpansions: {
        winRate: number;
        avgScore: number;
        plays: number
    };
}
