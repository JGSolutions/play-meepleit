export interface IGameStats {
    id: string;
    totalScore: number;
    totalPlays: number;
    avg: number;
}

export interface GameStatsStateModel {
    stats: Record<string, IGameStats>;
}
