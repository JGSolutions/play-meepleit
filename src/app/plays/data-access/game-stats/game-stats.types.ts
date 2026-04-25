export interface IGameStats {
    id: string;
    totalScore: number;
    totalPlays: number;
}

export interface GameStatsStateModel {
    stats: Record<string, IGameStats>;
}
