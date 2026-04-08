import { Action, createPropertySelectors, Selector, State, StateContext } from '@ngxs/store';
import { patch } from '@ngxs/store/operators';
import { inject, Injectable } from '@angular/core';
import { SessionPlaysService } from '../../../shared/services/session-plays.service';
import { GameStatsService } from '../../../shared/services/game-stats.service';
import { GameStatsStateModel, IGameStats } from './game-stats.types';
import { FetchAllGameStats, FetchGameStatsForId, MigrateStats, UpdateGameStats } from './game-stats.actions';
import { gameStatsStateDefaults } from './game-stats.utils';

@State<GameStatsStateModel>({
    name: gameStatsStateDefaults.sliceName,
    defaults: gameStatsStateDefaults.defaults
})
@Injectable()
export class GameStatsState {
    private _sessionPlayService = inject(SessionPlaysService);
    private _gameStatsService = inject(GameStatsService);

    public static selectors = createPropertySelectors<GameStatsStateModel>(GameStatsState);

    @Selector([GameStatsState.selectors.stats])
    static getGameStatsById(stats: Record<string, IGameStats>): (gameId: string) => IGameStats | undefined {
        return (gameId: string) => {
            return stats[gameId];
        }
    }

    @Action(FetchAllGameStats)
    async fetchAllGameStats(ctx: StateContext<GameStatsStateModel>, { uid }: FetchAllGameStats) {
        try {
            const statsArray = await this._gameStatsService.fetchGameStats(uid);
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
        const stats = await this._gameStatsService.fetchGameStatsForId(uid, gameId);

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

    @Action(UpdateGameStats)
    async updateGameStats(ctx: StateContext<GameStatsStateModel>, { uid, gameId, stats }: UpdateGameStats) {
        try {
            await this._gameStatsService.updateGameStats(uid, gameId, stats);

            const currentState = ctx.getState();
            const currentStats = currentState.stats[gameId];

            if (currentStats) {
                ctx.setState(
                    patch({
                        stats: patch({
                            [gameId]: patch({
                                ...stats
                            })
                        })
                    })
                );
            } else {
                ctx.setState(
                    patch({
                        stats: patch({
                            [gameId]: {
                                id: gameId,
                                ...stats
                            }
                        })
                    })
                );
            }
        } catch (error) {
            console.error('Error updating game stats:', error);
            throw error;
        }
    }
}
