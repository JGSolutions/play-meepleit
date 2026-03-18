import { ILogPlay, IOutcome } from "../types/plays.types";

export const calculateWinRate = (sessions: ILogPlay[], uid?: string): number => {
    if (sessions.length === 0) {
        return 0;
    }

    const wins = sessions.filter(session => {
        const player = uid ? session.players?.find(p => p.uid === uid) : null;
        const outcome = player?.outcome ?? session.outcome;
        return outcome === IOutcome.WIN;
    }).length;

    return Math.round((wins / sessions.length) * 100);
}

export const calculateHIndex = (playCounts: number[]): number => {
    const sorted = playCounts.sort((a, b) => b - a);

    let hIndex = 0;
    for (let i = 0; i < sorted.length; i++) {
        if (sorted[i] >= i + 1) {
            hIndex = i + 1;
        } else {
            break;
        }
    }

    return hIndex;
}
