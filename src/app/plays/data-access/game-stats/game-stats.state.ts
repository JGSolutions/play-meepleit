import { Action, createPropertySelectors, Selector, State, StateContext } from '@ngxs/store';
import { patch } from '@ngxs/store/operators';
import { inject, Injectable } from '@angular/core';
import { SessionPlaysService } from '../../../shared/services/session-plays.service';
import { GameStatsStateModel, IGameStats } from './game-stats.types';
import { FetchAllGameStats, FetchGameStatsForId, MigrateStats } from './game-stats.actions';
import { gameStatsStateDefaults } from './game-stats.utils';

@State<GameStatsStateModel>({
    name: gameStatsStateDefaults.sliceName,
    defaults: gameStatsStateDefaults.defaults
})
@Injectable()
export class GameStatsState {
    private _sessionPlayService = inject(SessionPlaysService);

    public static selectors = createPropertySelectors<GameStatsStateModel>(GameStatsState);

    // public static getGameStatsById(gameId: string) {
    //     return createSelector([GameStatsState], (state: GameStatsStateModel) => {
    //         return state.stats ? state.stats[gameId] : undefined;
    //     });
    // }

    @Selector([GameStatsState.selectors.stats])
    static getGameStatsById(stats: Record<string, IGameStats>): (gameId: string) => IGameStats | undefined {
        return (gameId: string) => {
            return stats[gameId];
        }
    }

    @Action(FetchAllGameStats)
    async fetchAllGameStats(ctx: StateContext<GameStatsStateModel>, { uid }: FetchAllGameStats) {
        try {
            const statsArray = await this._sessionPlayService.fetchGameStats(uid);
            const statsMap: Record<string, IGameStats> = {};

            statsArray.forEach(stat => {
                statsMap[stat.id] = stat;
            });

            ctx.patchState({
                stats: statsMap
            });
        } catch (error) {
            console.error('Error fetching game stats:', error);
            throw error;
        }
    }

    @Action(FetchGameStatsForId)
    async fetchGameStatsForId(ctx: StateContext<GameStatsStateModel>, { uid, gameId }: FetchGameStatsForId) {
        const stats = await this._sessionPlayService.fetchGameStatsForId(uid, gameId);
        if (stats) {
            ctx.setState(
                patch({
                    stats: patch({
                        [gameId]: stats
                    })
                })
            );
        }
    }

    @Action(MigrateStats)
    async migrateStats(ctx: StateContext<GameStatsStateModel>, { uid }: MigrateStats) {
        try {
            await this._sessionPlayService.migrateGameStats(uid);
            // After migration, refresh all stats
            ctx.dispatch(new FetchAllGameStats(uid));
        } catch (error) {
            console.error('Error migrating stats:', error);
            throw error;
        }
    }
}
