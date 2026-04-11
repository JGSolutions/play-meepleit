import { GameStatsStateModel } from './game-stats.types';

export const gameStatsStateDefaults: {
    sliceName: string;
    defaults: GameStatsStateModel;
} = {
    sliceName: 'gameStats',
    defaults: {
        stats: {}
    }
};
