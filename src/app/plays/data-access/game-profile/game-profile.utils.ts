import { IStateSliceDefaults, StateSliceName } from '../../../shared/data-access/user/store.models';
import { GameProfileStateModel } from './game-profile.types';

export const gameProfileStateDefaults: IStateSliceDefaults<GameProfileStateModel> = Object.freeze({
    sliceName: StateSliceName.GAME_PROFILE,
    defaults: {
        plays: undefined,
        aiFeedback: undefined,
        gameId: undefined,
    }
});
