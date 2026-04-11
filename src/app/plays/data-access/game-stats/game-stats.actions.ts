import { IGameStats } from './game-stats.types';

export class FetchAllGameStats {
    static readonly type = '[GameStats] FetchAllGameStats';
    constructor(public uid: string) {}
}

export class FetchGameStatsForId {
    static readonly type = '[GameStats] FetchGameStatsForId';
    constructor(public uid: string, public gameId: string) {}
}

export class MigrateStats {
    static readonly type = '[GameStats] MigrateStats';
    constructor(public uid: string) {}
}

export class UpdateGameStats {
    static readonly type = '[GameStats] UpdateGameStats';
    constructor(
        public uid: string,
        public gameId: string,
        public stats: Partial<IGameStats>
    ) {}
}
